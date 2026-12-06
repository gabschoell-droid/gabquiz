// Resolver v4 : recherche sur www.wikidata.org (cluster non limite) -> Q-candidats
// puis SPARQL: Q -> label + titre article en.wikipedia + description.
const fs = require('fs');
const https = require('https');
const p = require('path');
const D = __dirname;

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

function rawGet(url, host, tries) {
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
    if (tries < 3) return new Promise(r => setTimeout(r, 2000 + tries * 3000)).then(() => rawGet(url, host, tries + 1));
    throw e;
  });
}
async function wdSearch(name) {
  const u = 'https://www.wikidata.org/w/api.php?action=query&list=search&srsearch=' + encodeURIComponent(name + ' footballer') + '&srnamespace=0&srlimit=6&format=json';
  const j = await rawGet(u);
  return (j.query && j.query.search || []).map(s => s.title);
}
function sparql(query) {
  const body = 'query=' + encodeURIComponent(query);
  return new Promise((res, rej) => {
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
  // 1) recherche wd pour chaque nom (4 concurrents, 400ms min)
  let gate = Promise.resolve(), last = 0;
  const gget = async (fn) => { const job = gate.then(async () => { const g = 400 - (Date.now() - last); if (g > 0) await new Promise(r => setTimeout(r, g)); last = Date.now(); }); gate = job.catch(() => {}); await job; return fn(); };
  const candMap = new Map(); // name -> [Q...]
  let i = 0;
  async function worker() {
    while (i < todo.length) {
      const name = todo[i++];
      let qs = [];
      try { qs = await gget(() => wdSearch(name)); } catch (e) { console.log('err ' + name + ': ' + e.message); }
      candMap.set(name, qs);
      if (candMap.size % 50 === 0) console.log('recherche [' + candMap.size + '/' + todo.length + '] (' + Math.round((Date.now() - t0) / 1000) + 's)');
    }
  }
  await Promise.all(Array.from({ length: 4 }, worker));
  console.log('recherches wd terminees: ' + candMap.size + ' (' + Math.round((Date.now() - t0) / 1000) + 's)');

  // 2) SPARQL : Q -> label, article en, description
  const allQ = [...new Set([...candMap.values()].flat())].filter(q => /^Q\d+$/.test(q));
  console.log('Q uniques: ' + allQ.length);
  const qInfo = new Map();
  const CH = 400;
  for (let c = 0; c < allQ.length; c += CH) {
    const chunk = allQ.slice(c, c + CH);
    const q = 'PREFIX schema: <http://schema.org/>\nPREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>\n'
      + 'SELECT ?item ?lbl ?title ?desc WHERE {\n'
      + '  VALUES ?item { ' + chunk.map(q => '<http://www.wikidata.org/entity/' + q + '>').join(' ') + ' }\n'
      + '  ?item rdfs:label ?lbl FILTER(LANG(?lbl)="en")\n'
      + '  ?item schema:description ?desc FILTER(LANG(?desc)="en")\n'
      + '  OPTIONAL { ?art schema:about ?item ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ?title . }\n'
      + '}';
    let j = null;
    for (let t = 0; t < 4 && !j; t++) {
      try { j = await sparql(q); } catch (e) { console.log('SPARQL err: ' + e.message); await new Promise(r => setTimeout(r, 5000 * (t + 1))); }
    }
    if (!j) continue;
    for (const b of j.results.bindings) {
      const qid = b.item.value.split('/entity/')[1];
      if (!qInfo.has(qid)) qInfo.set(qid, []);
      qInfo.get(qid).push({ lbl: b.lbl.value, title: b.title ? b.title.value : null, desc: b.desc ? b.desc.value : '' });
    }
    console.log('sparql ' + c + ': done (' + Math.round((Date.now() - t0) / 1000) + 's)');
    fs.writeFileSync(p.join(D, '_wd-qinfo.json'), JSON.stringify([...qInfo.entries()]));
  }

  // 3) matching
  const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
  const out = [];
  let ok = 0, nomatch = 0;
  for (const [name, qs] of candMap) {
    const toks = name.split(/[\s'\u2019-]+/).map(t => norm(t)).filter(t => t.length > 1);
    let hits = [];
    for (const q of qs) {
      for (const inf of (qInfo.get(q) || [])) {
        if (!inf.title) continue;
        if (!/footballer|soccer player/i.test(inf.desc)) continue;
        if (toks.every(t => norm(inf.lbl).includes(t) || norm(inf.title).includes(t))) hits.push(inf);
      }
    }
    hits = [...new Map(hits.map(h => [h.title, h])).values()];
    if (hits.length === 1) { out.push({ name, title: hits[0].title, status: 'ok', src: 'wdsearch' }); resolved.set(name, hits[0].title); ok++; }
    else if (hits.length === 0) { out.push({ name, status: 'nomatch' }); nomatch++; }
    else out.push({ name, status: 'ambiguous', cands: hits.map(h => h.lbl + ' -> ' + h.title) });
  }
  fs.writeFileSync(p.join(D, 'titles-wdsearch.json'), JSON.stringify(out, null, 1));
  console.log('WDSEARCH: ok=' + ok + ' ambigus=' + (out.length - ok - nomatch) + ' nomatch=' + nomatch + ' en ' + Math.round((Date.now() - t0) / 1000) + 's');
})();
