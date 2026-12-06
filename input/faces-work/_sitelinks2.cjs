// Reprise multilangues très dosée : les langues qui ont échoué (429), 1 req/4s, backoff 90s.
const fs = require('fs');
const https = require('https');
const p = require('path');
const D = __dirname;

const sitelinks = new Map(JSON.parse(fs.readFileSync(p.join(D, '_sitelinks.json'), 'utf8')));
const prevLang = fs.existsSync(p.join(D, 'wiki-faces-lang.json')) ? JSON.parse(fs.readFileSync(p.join(D, 'wiki-faces-lang.json'), 'utf8')) : {};
// joueurs toujours sans visage
const clubsJs = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/clubs.js', 'utf8');
const players = new Set();
for (const o of clubsJs.match(/\{id:"[a-z0-9]+"[\s\S]*?squad:"[^"]*"\}/g) || []) {
  const sqm = o.match(/squad:"([^"]*)"/);
  if (!sqm) continue;
  for (const s of sqm[1].split(';')) { const n0 = s.split('|')[0]; if (n0) players.add(n0); }
}
const resolved = new Map();
for (const f of fs.readdirSync(D)) {
  if (f.startsWith('titles-') && f.endsWith('.json')) {
    for (const x of JSON.parse(fs.readFileSync(p.join(D, f), 'utf8'))) {
      if (x.title && x.status !== 'error') resolved.set(x.name, x.title);
    }
  }
}
const thumbOf = new Map(JSON.parse(fs.readFileSync(p.join(D, '_thumbs.json'), 'utf8')));
const p18Of = new Map(JSON.parse(fs.readFileSync(p.join(D, '_p18.json'), 'utf8')));
const need = [];
for (const [n, t] of resolved) {
  if (!players.has(n) || prevLang[n]) continue;
  if (thumbOf.get(t) || p18Of.get(t)) continue;
  need.push({ name: n, title: t });
}
console.log('joueurs sans visage a tenter: ' + need.length);
const nameByTitle = new Map();
for (const x of need) { if (!nameByTitle.has(x.title)) nameByTitle.set(x.title, []); nameByTitle.get(x.title).push(x.name); }

function rawGet(url, tries) {
  tries = tries || 0;
  return new Promise((res, rej) => {
    https.get(url, { headers: { 'User-Agent': 'album-panini-faces/1.0 (personal local research script)' } }, r => {
      if (r.statusCode !== 200) { r.resume(); return rej(Object.assign(new Error('HTTP ' + r.statusCode), { r429: r.statusCode === 429 })); }
      let b = '';
      r.on('data', c => b += c);
      r.on('end', () => { try { res(JSON.parse(b)); } catch (e) { rej(e); } });
    }).on('error', rej);
  }).catch(e => {
    if (e.r429 && tries < 4) return new Promise(r => setTimeout(r, 90000)).then(() => rawGet(url, tries + 1));
    if (!e.r429 && tries < 2) return new Promise(r => setTimeout(r, 3000)).then(() => rawGet(url, tries + 1));
    throw e;
  });
}
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/_/g, ' ').trim();

(async () => {
  const t0 = Date.now();
  const LANGS = ['es', 'it', 'de', 'tr', 'ru', 'nl', 'pt', 'fr'];
  let found = 0;
  const remaining = new Set(need.map(x => x.name));
  for (const lang of LANGS) {
    const titlesLang = [];
    for (const x of need) {
      const sl = sitelinks.get(x.title);
      if (sl && sl[lang] && remaining.has(x.name)) titlesLang.push(sl[lang]);
    }
    const uniq = [...new Set(titlesLang)];
    console.log(lang + ': ' + uniq.length + ' titres');
    if (!uniq.length) continue;
    const thumbLang = new Map();
    for (let i = 0; i < uniq.length; i += 48) {
      const batch = uniq.slice(i, i + 48);
      const url = 'https://' + lang + '.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail&pithumbsize=240&redirects=1&format=json&titles=' + encodeURIComponent(batch.join('|'));
      try {
        const j = await rawGet(url);
        const q = (j && j.query) || {};
        const redir = {};
        (q.redirects || []).forEach(rd => { redir[norm(rd.to)] = rd.from; });
        Object.values(q.pages || {}).forEach(pg => {
          if (pg.thumbnail && pg.thumbnail.source) {
            const orig = redir[norm(pg.title)] || pg.title;
            thumbLang.set(orig, pg.thumbnail.source);
          }
        });
        console.log('  batch ' + i + ' ok (' + Math.round((Date.now() - t0) / 1000) + 's)');
      } catch (e) { console.log('  batch ' + i + ' ECHEC: ' + e.message); }
      await new Promise(r => setTimeout(r, 4000));
    }
    for (const x of need) {
      const sl = sitelinks.get(x.title);
      if (!sl || !sl[lang]) continue;
      const u = thumbLang.get(sl[lang]);
      if (!u) continue;
      for (const n of nameByTitle.get(x.title)) {
        if (remaining.has(n)) { prevLang[n] = u.replace(/\?utm_[^"]*$/, ''); remaining.delete(n); found++; }
      }
    }
    fs.writeFileSync(p.join(D, 'wiki-faces-lang.json'), JSON.stringify(prevLang, null, 1));
    console.log(lang + ' termine, +' + found + ' cumul, restants=' + remaining.size);
  }
  console.log('MULTILANG 2: +' + found + ' en ' + Math.round((Date.now() - t0) / 1000) + 's');
})();
