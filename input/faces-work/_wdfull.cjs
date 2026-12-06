// Wikidata v4 : candidats P54 des 140 clubs — TOUTE l'histoire — + matching sous-chaîne.
const fs = require('fs');
const https = require('https');
const p = require('path');
const D = __dirname;

const CLUB_ART = JSON.parse(fs.readFileSync(p.join(D, '_clubart.json'), 'utf8'));
const clubsJs = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/clubs.js', 'utf8');
const players = new Map();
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
console.log('a resoudre: ' + todo.length);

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
const P = 'PREFIX schema: <http://schema.org/>\nPREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>\nPREFIX p: <http://www.wikidata.org/prop/>\nPREFIX ps: <http://www.wikidata.org/prop/statement/>\nPREFIX pq: <http://www.wikidata.org/prop/qualifier/>\n';
const artURI = t => 'https://en.wikipedia.org/wiki/' + encodeURIComponent(t.replace(/ /g, '_'));

(async () => {
  const t0 = Date.now();
  const clubIds = Object.keys(CLUB_ART).filter(cid => players.size && CLUB_ART[cid]);
  const gameClubIds = new Set();
  for (const o of clubsJs.match(/\{id:"[a-z0-9]+"[\s\S]*?squad:"[^"]*"\}/g) || []) {
    const idm = o.match(/id:"([a-z0-9]+)"/);
    if (idm) gameClubIds.add(idm[1]);
  }
  const valid = clubIds.filter(cid => gameClubIds.has(cid));
  console.log('clubs: ' + valid.length);
  const union = new Map();
  const CHUNK = 20;
  const unionFile = p.join(D, '_union-full.json');
  let startIdx = 0;
  if (fs.existsSync(unionFile)) {
    for (const c of JSON.parse(fs.readFileSync(unionFile, 'utf8'))) union.set(c.label + '|' + c.title, c);
    startIdx = 0; // on re-scanne les chunks sans resultats via un fichier d'etat
    console.log('reprise: ' + union.size + ' candidats');
  }
  const doneFile = p.join(D, '_union-done.json');
  const doneChunks = fs.existsSync(doneFile) ? new Set(JSON.parse(fs.readFileSync(doneFile, 'utf8'))) : new Set();
  for (let i = 0; i < valid.length; i += CHUNK) {
    if (doneChunks.has(i)) continue;
    const chunk = valid.slice(i, i + CHUNK);
    const vals = chunk.map(cid => '<' + artURI(CLUB_ART[cid]) + '>').join(' ');
    const q = P + 'SELECT DISTINCT ?name ?title ?start WHERE {\n'
      + '  VALUES ?clubArt { ' + vals + ' }\n'
      + '  ?clubArt schema:about ?club .\n'
      + '  ?player p:P54 ?st . ?st ps:P54 ?club .\n'
      + '  OPTIONAL { ?st pq:P580 ?start }\n'
      + '  ?player rdfs:label ?name FILTER(LANG(?name) = "en")\n'
      + '  ?art schema:about ?player ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ?title .\n'
      + '}';
    let j = null;
    for (let t = 0; t < 5 && !j; t++) {
      try { j = await sparql(q); }
      catch (e) { console.log('chunk ' + (i / CHUNK) + ' err: ' + String(e.message).slice(0, 80) + ' retry ' + (t + 1)); await new Promise(r => setTimeout(r, 4000 * (t + 1))); }
    }
    if (!j) { console.log('ECHEC chunk ' + i); continue; }
    const rows = j.results.bindings;
    for (const r of rows) {
      const k = r.name.value + '|' + r.title.value;
      const prev = union.get(k);
      if (!prev || (r.start && (!prev.start || r.start.value > prev.start))) {
        union.set(k, { label: r.name.value, title: r.title.value, start: r.start ? r.start.value : '' });
      }
    }
    doneChunks.add(i);
    fs.writeFileSync(unionFile, JSON.stringify([...union.values()]));
    fs.writeFileSync(doneFile, JSON.stringify([...doneChunks]));
    console.log('chunk ' + (i / CHUNK) + ': +' + rows.length + ' lignes, union=' + union.size + ' (' + Math.round((Date.now() - t0) / 1000) + 's)');
  }
  console.log('candidats uniques (toute histoire): ' + union.size);

  // matching sous-chaîne
  const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
  const cands = [...union.values()].map(c => ({ lbl: c.label, title: c.title, start: c.start || '', nl: norm(c.label), nt: norm(c.title) }));
  const out = [];
  let ok = 0, amb = 0, none = 0;
  for (const gname of todo) {
    const toks = gname.split(/[\s'\u2019-]+/).map(t => norm(t)).filter(t => t.length > 1);
    if (!toks.length) continue;
    const hits = cands.filter(c => toks.every(t => c.nl.includes(t) || c.nt.includes(t)));
    if (hits.length === 0) { none++; out.push({ name: gname, status: 'nomatch' }); continue; }
    if (hits.length === 1) { out.push({ name: gname, title: hits[0].title, status: 'ok', src: 'wd-full' }); resolved.set(gname, hits[0].title); ok++; continue; }
    hits.sort((a, b) => b.start.localeCompare(a.start));
    const exact = hits.filter(h => h.nl === norm(gname));
    const withStart = hits.filter(h => h.start);
    const topStart = withStart[0] ? withStart[0].start : '';
    const tied = withStart.filter(h => h.start === topStart);
    if (exact.length === 1) { out.push({ name: gname, title: exact[0].title, status: 'ok', src: 'wd-full' }); resolved.set(gname, exact[0].title); ok++; }
    else if (withStart.length && tied.length === 1) { out.push({ name: gname, title: tied[0].title, status: 'ok', src: 'wd-full' }); resolved.set(gname, tied[0].title); ok++; }
    else { amb++; out.push({ name: gname, status: 'ambiguous', cands: hits.slice(0, 5).map(h => h.lbl + ' (' + h.start.slice(0, 10) + ') -> ' + h.title) }); }
  }
  fs.writeFileSync(p.join(D, 'titles-full.json'), JSON.stringify(out, null, 1));
  console.log('FULL MATCH: ok=' + ok + ' ambigus=' + amb + ' nomatch=' + none + ' en ' + Math.round((Date.now() - t0) / 1000) + 's');
})();
