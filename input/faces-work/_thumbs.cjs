// Récupère les vignettes (pageimages) de tous les titres résolus -> data/wikiFaces.js
const fs = require('fs');
const https = require('https');
const p = require('path');
const D = __dirname;

const clubsJs = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/clubs.js', 'utf8');
const players = new Set();
for (const o of clubsJs.match(/\{id:"[a-z0-9]+"[\s\S]*?squad:"[^"]*"\}/g) || []) {
  const sqm = o.match(/squad:"([^"]*)"/);
  if (!sqm) continue;
  for (const s of sqm[1].split(';')) { const n0 = s.split('|')[0]; if (n0) players.add(n0); }
}

// titres fusionnés
const resolved = new Map();
for (const f of fs.readdirSync(D)) {
  if (f.startsWith('titles-') && f.endsWith('.json')) {
    for (const x of JSON.parse(fs.readFileSync(p.join(D, f), 'utf8'))) {
      if (x.title && x.status !== 'error') resolved.set(x.name, x.title);
    }
  }
}
for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync(p.join(D, 'overrides.json'), 'utf8')))) resolved.set(k, v);

const game = {}; // name -> title (uniquement joueurs du jeu)
for (const n of players) if (resolved.has(n)) game[n] = resolved.get(n);
console.log('joueurs du jeu avec titre: ' + Object.keys(game).length + ' / ' + players.size);

function rawGet(url, tries) {
  tries = tries || 0;
  return new Promise((res, rej) => {
    https.get(url, { headers: { 'User-Agent': 'album-panini-faces/1.0 (personal local research script)' } }, r => {
      if (r.statusCode === 429) { r.resume(); return rej(Object.assign(new Error('429'), { r429: true })); }
      if (r.statusCode !== 200) { r.resume(); return rej(new Error('HTTP ' + r.statusCode)); }
      let b = '';
      r.on('data', c => b += c);
      r.on('end', () => { try { res(JSON.parse(b)); } catch (e) { rej(e); } });
    }).on('error', rej);
  }).catch(e => {
    if (e.r429) return new Promise(r => setTimeout(r, 20000)).then(() => rawGet(url, tries + 1 < 5 ? tries + 1 : 5));
    if (tries < 3) return new Promise(r => setTimeout(r, 2000)).then(() => rawGet(url, tries + 1));
    throw e;
  });
}
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/_/g, ' ').trim();

(async () => {
  const t0 = Date.now();
  const titles = [...new Set(Object.values(game))];
  console.log('titres uniques a interroger: ' + titles.length);
  const thumbOf = new Map(); // title -> url
  const B = 48;
  let done = 0;
  // reprise
  const cacheFile = p.join(D, '_thumbs.json');
  if (fs.existsSync(cacheFile)) {
    for (const [k, v] of JSON.parse(fs.readFileSync(cacheFile, 'utf8'))) thumbOf.set(k, v);
    console.log('reprise: ' + thumbOf.size + ' vignettes deja connues');
  }
  for (let i = 0; i < titles.length; i += B) {
    const todoBatch = titles.slice(i, i + B).filter(t => !thumbOf.has(t));
    if (!todoBatch.length) { done += titles.slice(i, i + B).length; continue; }
    const url = 'https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail&pithumbsize=240&redirects=1&format=json&titles=' + encodeURIComponent(todoBatch.join('|'));
    let j;
    try { j = await rawGet(url); } catch (e) { console.log('pageimages err: ' + e.message); continue; }
    const q = (j && j.query) || {};
    const redir = {};
    (q.redirects || []).forEach(rd => { redir[norm(rd.to)] = rd.from; });
    let got = 0;
    Object.values(q.pages || {}).forEach(pg => {
      const orig = redir[norm(pg.title)] || pg.title; // titre demandé (avant redirection)
      if (pg.thumbnail && pg.thumbnail.source) {
        thumbOf.set(orig, pg.thumbnail.source);
        thumbOf.set(pg.title, pg.thumbnail.source);
        got++;
      }
    });
    done += todoBatch.length;
    console.log('[' + done + '/' + titles.length + '] vignettes connues: ' + thumbOf.size + ' (' + Math.round((Date.now() - t0) / 1000) + 's)');
    fs.writeFileSync(cacheFile, JSON.stringify([...thumbOf.entries()]));
  }
  fs.writeFileSync(cacheFile, JSON.stringify([...thumbOf.entries()]));
  console.log('vignettes: ' + thumbOf.size + ' / ' + titles.length);

  // name -> url
  const faces = {};
  let missing = 0;
  for (const [n, t] of Object.entries(game)) {
    const u = thumbOf.get(t);
    if (u) faces[n] = u.replace(/\?utm_[^"]*$/, ''); else missing++;
  }
  console.log('joueurs avec visage: ' + Object.keys(faces).length + ', sans vignette: ' + missing);
  fs.writeFileSync(p.join(D, 'wiki-faces-merged.json'), JSON.stringify(faces, null, 1));
  const keys = Object.keys(faces).sort((a, b) => a.localeCompare(b));
  const js = '// data/wikiFaces — nom de jeu -> URL de la vignette Wikipédia (photo réelle du joueur).\n'
    + '// Généré automatiquement (API MediaWiki pageimages) ; voir input/faces-work/.\n'
    + 'export const WIKI_FACES = {' + keys.map(k => JSON.stringify(k) + ':' + JSON.stringify(faces[k])).join(',') + '};\n';
  fs.writeFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/wikiFaces.js', js);
  console.log('src/data/wikiFaces.js ecrit: ' + keys.length + ' entrees, ' + js.length + ' octets');
})();
