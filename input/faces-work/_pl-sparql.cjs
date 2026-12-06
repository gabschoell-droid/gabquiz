// _pl-sparql.cjs — Bundesliga : identites via P54 par club (start recent), titres multi-langues + P18.
// Sauvegarde incrementale : _pl-clubs.json (phase A), _pl-match.json (phase B).
const fs = require('fs');
const https = require('https');
const p = require('path');
const ROOT = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini';
const D = ROOT + '/input/faces-work';

const CLUB_ART = {
  ars: 'Arsenal F.C.', mci: 'Manchester City F.C.', liv: 'Liverpool F.C.', che: 'Chelsea F.C.',
  mun: 'Manchester United F.C.', tot: 'Tottenham Hotspur F.C.', new: 'Newcastle United F.C.', avl: 'Aston Villa F.C.',
  bha: 'Brighton & Hove Albion F.C.', cov: 'Coventry City F.C.', cry: 'Crystal Palace F.C.', eve: 'Everton F.C.',
  ful: 'Fulham F.C.', bre: 'Brentford F.C.', nfo: 'Nottingham Forest F.C.', bou: 'AFC Bournemouth',
  ips: 'Ipswich Town F.C.', lee: 'Leeds United F.C.', sun: 'Sunderland A.F.C.', hul: 'Hull City A.F.C.'
};

// joueurs du jeu (BU) sans photo + titres resolus existants
const clubsJs = fs.readFileSync(ROOT + '/src/data/clubs.js', 'utf8');
const faces = JSON.parse(fs.readFileSync(D + '/wiki-faces-merged.json', 'utf8'));
const titlesMerged = JSON.parse(fs.readFileSync(D + '/wiki-titles-merged.json', 'utf8'));
const buClubs = new Map(); // cid -> [gameName...]
for (const o of clubsJs.match(/\{id:"[a-z0-9]+"[\s\S]*?squad:"[^"]*"\}/g) || []) {
  const lg = (o.match(/lg:"([^"]+)"/) || [])[1];
  if (lg !== 'PL') continue;
  const id = (o.match(/id:"([a-z0-9]+)"/) || [])[1];
  const sq = (o.match(/squad:"([^"]*)"/) || [])[1];
  buClubs.set(id, sq.split(';').map(s => s.split('|')[0]).filter(Boolean));
}
const missing = [];
for (const [cid, names] of buClubs) {
  for (const n of names) if (!faces[n]) missing.push({ name: n, cid, curTitle: titlesMerged[n] || null });
}
console.log('sans photo BU: ' + missing.length);

const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
const toks = s => s.split(/[\s'\u2019-]+/).map(t => norm(t)).filter(t => t.length > 1);

function sparql(query) {
  const body = 'query=' + encodeURIComponent(query);
  return new Promise((res, rej) => {
    const req = https.request({
      hostname: 'query.wikidata.org', path: '/sparql?format=json', method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Accept': 'application/sparql-results+json', 'User-Agent': 'album-panini-faces/1.0 (local research script)' }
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
async function sparqlRetry(q, label) {
  for (let t = 0; t < 5; t++) {
    try { return await sparql(q); }
    catch (e) { console.log('SPARQL err (' + label + '): ' + e.message + ' retry ' + (t + 1)); await new Promise(r => setTimeout(r, 5000 * (t + 1))); }
  }
  return null;
}

(async () => {
  const t0 = Date.now();
  const P = 'PREFIX schema: <http://schema.org/>\nPREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>\nPREFIX p: <http://www.wikidata.org/prop/>\nPREFIX ps: <http://www.wikidata.org/prop/statement/>\nPREFIX pq: <http://www.wikidata.org/prop/qualifier/>\nPREFIX wdt: <http://www.wikidata.org/prop/direct/>\nPREFIX xsd: <http://www.w3.org/2001/XMLSchema#>\n';

  // ---- phase A : Q-ID de chaque club + joueurs
  const clubFile = p.join(D, '_pl-clubs.json');
  let clubData = fs.existsSync(clubFile) ? JSON.parse(fs.readFileSync(clubFile, 'utf8')) : {};
  for (const cid of Object.keys(CLUB_ART)) {
    if (clubData[cid] && clubData[cid].players) continue;
    const art = 'https://en.wikipedia.org/wiki/' + encodeURIComponent(CLUB_ART[cid].replace(/ /g, '_'));
    const jq = await sparqlRetry(P + 'SELECT ?club WHERE { <' + art + '> schema:about ?club } LIMIT 1', 'qid ' + cid);
    const qid = jq && jq.results.bindings[0] ? jq.results.bindings[0].club.value.split('/entity/')[1] : null;
    if (!qid) { console.log(cid + ': Q-ID INTROUVABLE'); continue; }
    const q = P + 'SELECT ?qid ?label ?desc ?start ?end ?en ?de ?fr ?it ?es ?p18 WHERE {\n'
      + ' ?st ps:P54 wd:' + qid + ' ; pq:P580 ?start .\n'
      + ' OPTIONAL { ?st pq:P582 ?end }\n'
      + ' FILTER(!BOUND(?end) || ?end >= "2026-07-01"^^xsd:dateTime)\n'
      + ' ?player p:P54 ?st .\n'
      + ' BIND(REPLACE(STR(?player), "http://www.wikidata.org/entity/", "") AS ?qid)\n'
      + ' ?player rdfs:label ?label FILTER(LANG(?label)="en")\n'
      + ' OPTIONAL { ?player schema:description ?desc FILTER(LANG(?desc)="en") }\n'
      + ' OPTIONAL { ?player wdt:P18 ?p18 }\n'
      + ' OPTIONAL { ?a1 schema:about ?player ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ?en . }\n'
      + ' OPTIONAL { ?a2 schema:about ?player ; schema:isPartOf <https://de.wikipedia.org/> ; schema:name ?de . }\n'
      + ' OPTIONAL { ?a3 schema:about ?player ; schema:isPartOf <https://fr.wikipedia.org/> ; schema:name ?fr . }\n'
      + ' OPTIONAL { ?a4 schema:about ?player ; schema:isPartOf <https://it.wikipedia.org/> ; schema:name ?it . }\n'
      + ' OPTIONAL { ?a5 schema:about ?player ; schema:isPartOf <https://es.wikipedia.org/> ; schema:name ?es . }\n'
      + '}';
    const j = await sparqlRetry(q, 'players ' + cid);
    const players = {};
    if (j) for (const b of j.results.bindings) {
      const q2 = b.qid.value;
      if (!players[q2]) players[q2] = { qid: q2, label: b.label.value, desc: b.desc ? b.desc.value : '', starts: [], en: null, de: null, fr: null, it: null, es: null, p18: null };
      const pl = players[q2];
      pl.starts.push(b.start ? b.start.value : '');
      if (b.en && !pl.en) pl.en = b.en.value;
      if (b.de && !pl.de) pl.de = b.de.value;
      if (b.fr && !pl.fr) pl.fr = b.fr.value;
      if (b.it && !pl.it) pl.it = b.it.value;
      if (b.es && !pl.es) pl.es = b.es.value;
      if (b.p18 && !pl.p18) pl.p18 = b.p18.value.split('/').pop();
    }
    clubData[cid] = { qid, players };
    fs.writeFileSync(clubFile, JSON.stringify(clubData));
    console.log(cid + ' (' + qid + '): ' + Object.keys(players).length + ' joueurs (' + Math.round((Date.now() - t0) / 1000) + 's)');
  }

  // ---- phase A2 : resolution titre existant -> Q (pour les non-matches avec titre)
  // (fait dans _pl-match.cjs)

  console.log('PHASE A OK en ' + Math.round((Date.now() - t0) / 1000) + 's');
})();
