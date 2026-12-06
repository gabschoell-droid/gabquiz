// Resolver v3 : recherche en.wikipedia via SPARQL SERVICE mwapi (exécuté côté serveur Wikidata).
const fs = require('fs');
const https = require('https');
const p = require('path');
const D = __dirname;

const clubsJs = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/clubs.js', 'utf8');
const players = new Map(); // name -> club (pour le hint)
for (const o of clubsJs.match(/\{id:"[a-z0-9]+"[\s\S]*?squad:"[^"]*"\}/g) || []) {
  const clm = o.match(/club:"([^"]+)"/), sqm = o.match(/squad:"([^"]*)"/);
  if (!clm || !sqm) continue;
  for (const s of sqm[1].split(';')) {
    const n0 = s.split('|')[0];
    if (n0 && !players.has(n0)) players.set(n0, clm[1]);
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
console.log('titres resolus: ' + resolved.size);
const todo = [...players.keys()].filter(n => !resolved.has(n));
console.log('a resoudre (mwapi): ' + todo.length);

function sparql(query) {
  return new Promise((res, rej) => {
    const body = 'query=' + encodeURIComponent(query);
    const req = https.request({
      hostname: 'query.wikidata.org', path: '/sparql?format=json', method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Accept': 'application/sparql-results+json', 'User-Agent': 'album-panini-faces/1.0 (personal local research script)' }
    }, r => {
      if (r.statusCode !== 200) { let b=''; r.on('data',c=>b+=c); r.on('end',()=>rej(new Error('SPARQL HTTP ' + r.statusCode + ' ' + b.slice(0,200)))); return; }
      let b = '';
      r.on('data', c => b += c);
      r.on('end', () => { try { res(JSON.parse(b)); } catch (e) { rej(e); } });
    });
    req.on('error', rej);
    req.end(body);
  });
}
const P = 'PREFIX wikibase: <http://wikiba.se/ontology#>\nPREFIX bd: <http://www.bigdata.com/rdf#>\nPREFIX mwapi: <https://www.mediawiki.org/ontology#API/>\n';

// une requête = un lot de noms ; mwapi recherche "<name> <club> footballer"
async function searchBatch(names) {
  const vals = names.map(n => '"' + (n + ' ' + (players.get(n) || '') + ' footballer').replace(/"/g, "'") + '"').join(' ');
  const q = P + 'SELECT ?q ?title WHERE {\n'
    + '  VALUES ?q { ' + vals + ' }\n'
    + '  SERVICE mwapi {\n'
    + '    bd:serviceParam mwapi:endpoint "en.wikipedia.org" ;\n'
    + '                    mwapi:action "query" ; mwapi:list "search" ; mwapi:srsearch ?q ; mwapi:srlimit "6" ; mwapi:format "json" .\n'
    + '    ?title wikibase:apiOutputPath "/query/search/search[title]"\n'
    + '  }\n'
    + '}';
  const j = await sparql(q);
  const byQ = new Map();
  for (const b of j.results.bindings) {
    const q = b.q.value;
    if (!byQ.has(q)) byQ.set(q, []);
    byQ.get(q).push(b.title.value);
  }
  return byQ;
}
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/_/g, ' ').trim();
function pickTitle(name, results) {
  const toks = name.split(/\s+/).filter(t => t.replace(/[^a-zà-ÿ]/gi, '').length > 1);
  for (const t of results) {
    if (/^list of|disambiguation|\(disambiguation\)/i.test(t || '')) continue;
    if (toks.length && toks.every(tk => norm(t).includes(norm(tk)))) return t;
  }
  return null;
}

(async () => {
  const t0 = Date.now();
  const out = [];
  let ok = 0, nomatch = 0;
  const CHUNK = 40;
  for (let i = 0; i < todo.length; i += CHUNK) {
    const chunk = todo.slice(i, i + CHUNK);
    let byQ = null;
    for (let t = 0; t < 3 && !byQ; t++) {
      try { byQ = await searchBatch(chunk); }
      catch (e) { console.log('mwapi err: ' + String(e.message).slice(0, 150)); await new Promise(r => setTimeout(r, 4000 * (t + 1))); }
    }
    if (!byQ) { chunk.forEach(n => out.push({ name: n, status: 'error' })); continue; }
    for (const n of chunk) {
      const q = n + ' ' + (players.get(n) || '') + ' footballer';
      const titles = byQ.get(q) || [];
      const title = pickTitle(n, titles);
      if (title) { out.push({ name: n, title, status: 'ok', src: 'mwapi' }); resolved.set(n, title); ok++; }
      else { out.push({ name: n, status: 'nomatch', titles: titles.slice(0, 3) }); nomatch++; }
    }
    console.log('[' + Math.min(i + CHUNK, todo.length) + '/' + todo.length + '] ok=' + ok + ' nomatch=' + nomatch + ' (' + Math.round((Date.now() - t0) / 1000) + 's)');
    fs.writeFileSync(p.join(D, 'titles-mwapi.json'), JSON.stringify(out, null, 1));
  }
  console.log('MWAPI TERMINE: ok=' + ok + ' nomatch=' + nomatch + ' en ' + Math.round((Date.now() - t0) / 1000) + 's');
})();
