// P18 Wikidata pour les joueurs dont l'article en n'a pas de vignette.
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

// joueurs sans vignette
const missing = [];
for (const [n, t] of resolved) {
  if (!players.has(n)) continue;
  if (!thumbOf.get(t)) missing.push({ name: n, title: t });
}
console.log('joueurs sans vignette en: ' + missing.length);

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
(async () => {
  const t0 = Date.now();
  const p18 = new Map(); // title -> filename
  const uniqTitles = [...new Set(missing.map(m => m.title))];
  console.log('titres uniques sans vignette: ' + uniqTitles.length);
  const artURI = t => 'https://en.wikipedia.org/wiki/' + encodeURIComponent(t.replace(/ /g, '_'));
  const uriToTitle = new Map();
  for (const t of uniqTitles) uriToTitle.set(artURI(t), t);
  const CH = 350;
  for (let i = 0; i < uniqTitles.length; i += CH) {
    const chunk = uniqTitles.slice(i, i + CH);
    const q = 'PREFIX schema: <http://schema.org/>\n'
      + 'SELECT ?art ?img WHERE {\n'
      + '  VALUES ?art { ' + chunk.map(t => '<' + artURI(t) + '>').join(' ') + ' }\n'
      + '  ?art schema:about ?item .\n'
      + '  ?item <http://www.wikidata.org/prop/direct/P18> ?img .\n'
      + '}';
    let j = null;
    for (let t = 0; t < 4 && !j; t++) {
      try { j = await sparql(q); }
      catch (e) { console.log('err: ' + String(e.message).slice(0, 100)); await new Promise(r => setTimeout(r, 4000 * (t + 1))); }
    }
    if (!j) continue;
    for (const b of j.results.bindings) {
      const title = uriToTitle.get(b.art.value);
      if (!title) continue;
      const fname = decodeURIComponent(b.img.value.split('/Special:FilePath/').pop());
      if (!p18.has(title)) p18.set(title, fname);
    }
    console.log('chunk ' + (i / CH) + ': p18=' + p18.size + ' (' + Math.round((Date.now() - t0) / 1000) + 's)');
    fs.writeFileSync(p.join(D, '_p18.json'), JSON.stringify([...p18.entries()]));
  }
  console.log('P18 trouves: ' + p18.size + ' / ' + uniqTitles.length);
})();
