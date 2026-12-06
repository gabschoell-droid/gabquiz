// _commons.cjs — categories Commons (P373 / sitelinks) des joueurs sans visage -> photo via categorymembers.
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
const resolved = new Map();
for (const f of fs.readdirSync(D)) {
  if (f.startsWith('titles-') && f.endsWith('.json')) {
    for (const x of JSON.parse(fs.readFileSync(p.join(D, f), 'utf8'))) {
      if (x.title && x.status !== 'error') resolved.set(x.name, x.title);
    }
  }
}
for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync(p.join(D, 'overrides.json'), 'utf8')))) resolved.set(k, v);
const thumbOf = new Map(JSON.parse(fs.readFileSync(p.join(D, '_thumbs.json'), 'utf8')));
const p18Of = new Map(JSON.parse(fs.readFileSync(p.join(D, '_p18.json'), 'utf8')));
const langFile = p.join(D, 'wiki-faces-lang.json');
const prevLang = fs.existsSync(langFile) ? JSON.parse(fs.readFileSync(langFile, 'utf8')) : {};
const faceOvFile = p.join(D, 'wiki-faces-override.json');
const faceOv = fs.existsSync(faceOvFile) ? JSON.parse(fs.readFileSync(faceOvFile, 'utf8')) : {};

const need = [];
for (const [n, t] of resolved) {
  if (!players.has(n) || prevLang[n] || faceOv[n]) continue;
  if (thumbOf.get(t) || p18Of.get(t)) continue;
  need.push({ name: n, title: t });
}
console.log('joueurs sans visage (apres langues): ' + need.length);

function sparql(query) {
  return new Promise((res, rej) => {
    const body = 'query=' + encodeURIComponent(query);
    const req = https.request({
      hostname: 'query.wikidata.org', path: '/sparql?format=json', method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Accept': 'application/sparql-results+json', 'User-Agent': 'album-panini-faces/1.0 (personal local research script)' }
    }, r => {
      if (r.statusCode !== 200) { r.resume(); return rej(new Error('SPARQL HTTP ' + r.statusCode)); }
      let b = '';
      r.on('data', c => b += c);
      r.on('end', () => { try { res(JSON.parse(b)); } catch (e) { rej(e); } });
    });
    req.on('error', rej);
    req.end(body);
  });
}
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
const artURI = t => 'https://en.wikipedia.org/wiki/' + encodeURIComponent(t.replace(/ /g, '_'));
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');

(async () => {
  const t0 = Date.now();
  // 1) categories commons par item (P373 + sitelink Category:)
  const uniqTitles = [...new Set(need.map(x => x.title))];
  console.log('titres: ' + uniqTitles.length);
  const uriToTitle = new Map();
  for (const t of uniqTitles) uriToTitle.set(artURI(t), t);
  const catOf = new Map(); // enTitle -> [categories]
  const CH = 300;
  for (let i = 0; i < uniqTitles.length; i += CH) {
    const chunk = uniqTitles.slice(i, i + CH);
    const q = 'PREFIX schema: <http://schema.org/>\nPREFIX wdt: <http://www.wikidata.org/prop/direct/>\n'
      + 'SELECT ?enArt ?cat WHERE {\n'
      + '  VALUES ?enArt { ' + chunk.map(t => '<' + artURI(t) + '>').join(' ') + ' }\n'
      + '  ?enArt schema:about ?item .\n'
      + '  { ?item wdt:P373 ?cat }\n'
      + '  UNION\n'
      + '  { ?catArt schema:about ?item . FILTER(STRSTARTS(STR(?catArt), "https://commons.wikimedia.org/wiki/Category:")) \n'
      + '    BIND(REPLACE(STR(?catArt), "https://commons.wikimedia.org/wiki/Category:", "") AS ?catRaw) BIND(?catRaw AS ?cat) }\n'
      + '}';
    let j = null;
    for (let t = 0; t < 4 && !j; t++) {
      try { j = await sparql(q); } catch (e) { console.log('err: ' + String(e.message).slice(0, 90)); await new Promise(r => setTimeout(r, 5000 * (t + 1))); }
    }
    if (!j) continue;
    for (const b of j.results.bindings) {
      if (!b.cat || !b.enArt) continue;
      const t = uriToTitle.get(b.enArt.value);
      const cat = decodeURIComponent(b.cat.value.replace(/_/g, ' ')).replace(/Category:/g, '');
      if (!t || !cat) continue;
      if (!catOf.has(t)) catOf.set(t, new Set());
      catOf.get(t).add(cat);
    }
    console.log('cat chunk ' + (i / CH) + ' (' + Math.round((Date.now() - t0) / 1000) + 's)');
  }
  console.log('items avec categorie commons: ' + catOf.size);

  // 2) categorymembers -> premier fichier image pertinent
  const nameByTitle = new Map();
  for (const x of need) { if (!nameByTitle.has(x.title)) nameByTitle.set(x.title, []); nameByTitle.get(x.title).push(x.name); }
  const out = {};
  let found = 0;
  let ci = 0;
  for (const [t, cats] of catOf) {
    ci++;
    const names = nameByTitle.get(t) || [];
    if (!names.length) continue;
    const surnames = [...new Set(names.map(n => norm(n.split(/[\s'\u2019-]+/).pop())))];
    let bestFile = null;
    for (const cat of cats) {
      const url = 'https://commons.wikimedia.org/w/api.php?action=query&list=categorymembers&cmtitle=' + encodeURIComponent('Category:' + cat.replace(/ /g, '_')) + '&cmtype=file&cmlimit=30&format=json';
      try {
        const j = await rawGet(url);
        const members = (j.query && j.query.categorymembers) || [];
        // preferer un fichier dont le nom contient le nom de famille
        let cand = null;
        for (const m of members) {
          const t2 = m.title || '';
          if (!/\.(jpe?g|png)$/i.test(t2)) continue;
          const nt = norm(decodeURIComponent(t2));
          if (surnames.some(s => s.length > 2 && nt.includes(s))) { cand = t2; break; }
        }
        if (!cand && members.length) {
          const img = members.find(m => /\.(jpe?g|png)$/i.test(m.title || ''));
          if (img) cand = img.title;
        }
        if (cand) { bestFile = cand; break; }
      } catch (e) {
        if (String(e.message).includes('429')) { console.log('429 commons, pause'); await new Promise(r => setTimeout(r, 60000)); }
      }
      await new Promise(r => setTimeout(r, 500));
    }
    if (bestFile) {
      const fname = bestFile.replace(/^File:/, '');
      const u = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(fname) + '?width=240';
      for (const n of names) { if (!prevLang[n]) { prevLang[n] = u; found++; } }
      fs.writeFileSync(langFile, JSON.stringify(prevLang, null, 1));
    }
    if (ci % 25 === 0) console.log('cats ' + ci + '/' + catOf.size + ' + ' + found + ' (' + Math.round((Date.now() - t0) / 1000) + 's)');
  }
  fs.writeFileSync(langFile, JSON.stringify(prevLang, null, 1));
  console.log('COMMONS: +' + found + ' en ' + Math.round((Date.now() - t0) / 1000) + 's');
})();
