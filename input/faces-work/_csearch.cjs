// _csearch.cjs — recherche de fichiers Commons par nom pour les joueurs IC/PL/SA sans photo.
const fs = require('fs');
const https = require('https');
const p = require('path');
const D = __dirname;

const clubsJs = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/clubs.js', 'utf8');
const players = new Map();
for (const o of clubsJs.match(/\{id:"[a-z0-9]+"[\s\S]*?squad:"[^"]*"\}/g) || []) {
  const idm = o.match(/id:"([a-z0-9]+)"/), lgm = o.match(/lg:"([A-Z2]+)"/), sqm = o.match(/squad:"([^"]*)"/);
  if (!idm || !sqm) continue;
  const lg = idm[1] === 'ico' ? 'IC' : (lgm ? lgm[1] : null);
  for (const s of sqm[1].split(';')) {
    const t = s.split('|');
    if (t[0] && (lg === 'IC' || lg === 'PL' || lg === 'SA')) players.set(t[0], lg);
  }
}
const resolved = new Map();
for (const f of fs.readdirSync(D)) {
  if (f.startsWith('titles-') && f.endsWith('.json')) {
    for (const x of JSON.parse(fs.readFileSync(p.join(D, f), 'utf8'))) {
      if (x.title && x.status !== 'error') resolved.set(x.name, x.title);
    }
  }
}
for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync(p.join(D, 'overrides.json'), 'utf8')))) resolved.set(k, v);
const faces = JSON.parse(fs.readFileSync(p.join(D, 'wiki-faces-merged.json'), 'utf8'));
const need = [];
for (const [n, lg] of players) {
  if (faces[n] || !resolved.get(n)) continue;
  need.push({ name: n, lg, full: resolved.get(n) });
}
console.log('IC/PL/SA sans photo: ' + need.length);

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
    if (e.r429 && tries < 4) return new Promise(r => setTimeout(r, 60000)).then(() => rawGet(url, tries + 1));
    if (!e.r429 && tries < 2) return new Promise(r => setTimeout(r, 3000)).then(() => rawGet(url, tries + 1));
    throw e;
  });
}
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');

(async () => {
  const t0 = Date.now();
  const found = {};
  const fails = [];
  let ok = 0, none = 0, err = 0;
  const saveFile = p.join(D, 'wiki-faces-commons.json');
  if (fs.existsSync(saveFile)) Object.assign(found, JSON.parse(fs.readFileSync(saveFile, 'utf8')));
  for (const x of need) {
    if (found[x.name]) continue;
    // mots du nom complet : premiers et derniers tokens significatifs
    const toks = x.full.split(/\s+/).filter(t => norm(t).length > 1);
    if (!toks.length) continue;
    // requete : "Prénom Nom" en guillemets si possible
    const first = toks[0], last = toks[toks.length - 1];
    const q = first === last ? 'intitle:' + last : 'insource:"' + first + ' ' + last + '"';
    const url = 'https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=' + encodeURIComponent(q) + '&srnamespace=6&srlimit=10&format=json';
    try {
      const j = await rawGet(url);
      const res = (j.query && j.query.search) || [];
      let pick = null;
      for (const s of res) {
        const t = norm(s.title);
        if (!/\.(jpe?g|png)$/i.test(s.title)) continue;
        // le fichier doit contenir prenom+nom (concatenes) OU les deux mots
        const fl = norm(first) + norm(last);
        if (t.includes(fl) || (t.includes(norm(first)) && t.includes(norm(last)))) { pick = s.title; break; }
      }
      if (pick) {
        const fname = pick.replace(/^File:/, '');
        found[x.name] = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(fname) + '?width=240';
        ok++;
        fs.writeFileSync(saveFile, JSON.stringify(found, null, 1));
      } else none++;
    } catch (e) { err++; fails.push(x.name); }
    const done = ok + none + err;
    if (done % 20 === 0) console.log('[' + done + '/' + need.length + '] ok=' + ok + ' rien=' + none + ' err=' + err + ' (' + Math.round((Date.now() - t0) / 1000) + 's)');
    await new Promise(r => setTimeout(r, 1300));
  }
  fs.writeFileSync(saveFile, JSON.stringify(found, null, 1));
  console.log('COMMONS SEARCH: ok=' + ok + ' rien=' + none + ' err=' + err + ' en ' + Math.round((Date.now() - t0) / 1000) + 's');
  if (fails.length) console.log('erreurs: ' + [...new Set(fails)].slice(0, 20).join(', '));
})();
