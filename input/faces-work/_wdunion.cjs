// Wikidata v3 : candidats P54 des 140 clubs (filtre permissif) + matching GLOBAL (union des clubs).
const fs = require('fs');
const https = require('https');
const p = require('path');
const D = __dirname;

const CLUB_ART = {
  ars:"Arsenal F.C.", mci:"Manchester City F.C.", liv:"Liverpool F.C.", che:"Chelsea F.C.", mun:"Manchester United F.C.",
  tot:"Tottenham Hotspur F.C.", new:"Newcastle United F.C.", avl:"Aston Villa F.C.", bha:"Brighton & Hove Albion F.C.",
  cov:"Coventry City F.C.", cry:"Crystal Palace F.C.", eve:"Everton F.C.", ful:"Fulham F.C.", bre:"Brentford F.C.",
  nfo:"Nottingham Forest F.C.", bou:"AFC Bournemouth", ips:"Ipswich Town F.C.", lee:"Leeds United F.C.",
  sun:"Sunderland A.F.C.", hul:"Hull City A.F.C.",
  lee2:"Leeds United F.C.", burc:"Burnley F.C.", shu:"Sheffield United F.C.", wat:"Watford F.C.", nor:"Norwich City F.C.",
  mids:"Middlesbrough F.C.", stc:"Stoke City F.C.", cov2:"Coventry City F.C.", der:"Derby County F.C.",
  wba:"West Bromwich Albion F.C.", sou2:"Southampton F.C.", bir:"Birmingham City F.C.", swa:"Swansea City A.F.C.",
  car:"Cardiff City F.C.", pre:"Preston North End F.C.", qpr:"Queens Park Rangers F.C.", mil:"Millwall F.C.",
  brc:"Bristol City F.C.", shw:"Sheffield Wednesday F.C.", bol2:"Bolton Wanderers F.C.", cha:"Charlton Athletic F.C.",
  pom:"Portsmouth F.C.", rea:"Reading F.C.", wre:"Wrexham A.F.C.",
  bar2:"Barnsley F.C.", blp:"Blackpool F.C.", wig:"Wigan Athletic F.C.", rot:"Rotherham United F.C.",
  don:"Doncaster Rovers F.C.", pet:"Peterborough United F.C.", ley:"Leyton Orient F.C.", lin:"Lincoln City F.C.",
  stv:"Stevenage F.C.", bur:"Burton Albion F.C.", exe:"Exeter City F.C.", craw:"Crawley Town F.C.",
  sto:"Stockport County F.C.", man:"Mansfield Town F.C.", nor2:"Northampton Town F.C.", brs:"Bristol Rovers F.C.",
  shrew:"Shrewsbury Town F.C.", cam:"Cambridge United F.C.", wyc:"Wycombe Wanderers F.C.", har:"Hartlepool United F.C.",
  rma:"Real Madrid CF", bar:"FC Barcelona", atm:"Atlético Madrid", ath:"Athletic Bilbao", vil:"Villarreal CF",
  bet:"Real Betis", rso:"Real Sociedad", val:"Valencia CF", sev:"Sevilla FC", cel:"RC Celta de Vigo",
  ray:"Rayo Vallecano", osa:"CA Osasuna", rac:"Racing de Santander", dep:"Deportivo de La Coruña", mal:"Málaga CF",
  get:"Getafe CF", esp:"RCD Espanyol", ala:"Deportivo Alavés", lev:"Levante UD", elc:"Elche CF",
  int:"Inter Milan", mi:"AC Milan", juv:"Juventus FC", nap:"SSC Napoli", ata:"Atalanta BC", rom:"AS Roma",
  laz:"SS Lazio", fio:"ACF Fiorentina", bol:"Bologna FC 1909", tor:"Torino FC", udi:"Udinese Calcio",
  gen:"Genoa CFC", cag:"Cagliari Calcio", com:"Como 1907", par:"Parma Calcio 1913", lec:"US Lecce",
  sas:"US Sassuolo Calcio", ven:"Venezia FC", fro:"Frosinone Calcio", mza:"AC Monza",
  bay:"FC Bayern Munich", lev2:"Bayer 04 Leverkusen", bvb:"Borussia Dortmund", rbl:"RB Leipzig",
  sge:"Eintracht Frankfurt", vfb:"VfB Stuttgart", scf:"SC Freiburg", m05:"1. FSV Mainz 05", svw:"SV Werder Bremen",
  tsg:"TSG 1899 Hoffenheim", fcu:"1. FC Union Berlin", fca:"FC Augsburg", bmg:"Borussia Mönchengladbach",
  hsv:"Hamburger SV", koe:"1. FC Köln", elv:"SV Elversberg", s04:"FC Schalke 04", scp:"SC Paderborn 07",
  psg:"Paris Saint-Germain FC", om:"Olympique de Marseille", asm:"AS Monaco FC", lyo:"Olympique Lyonnais",
  losc:"Lille OSC", nic:"OGC Nice", rcl:"RC Lens", ras:"RC Strasbourg Alsace", tfc:"Toulouse FC",
  sb29:"Stade Brestois 29", hac:"Le Havre AC", aja:"AJ Auxerre", sco:"Angers SCO", fcl:"FC Lorient",
  pfc:"Paris FC", srfc:"Stade Rennais FC", tro:"ES Troyes AC", lem:"Le Mans FC"
};
const CLUB_ALT = {
  dep: ["Deportivo de La Coruña", "Deportivo de la Coruña", "RC Deportivo de La Coruña", "Real Club Deportivo de La Coruña", "Deportivo La Coruña", "Depor"],
};

const clubsJs = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/clubs.js', 'utf8');
const gameClubs = new Map();
for (const o of clubsJs.match(/\{id:"[a-z0-9]+"[\s\S]*?squad:"[^"]*"\}/g) || []) {
  const idm = o.match(/id:"([a-z0-9]+)"/), sqm = o.match(/squad:"([^"]*)"/);
  if (!idm || !sqm || idm[1] === 'ico') continue;
  gameClubs.set(idm[1], sqm[1].split(';').filter(x => x.split('|')[0]).map(x => x.split('|')[0]));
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
const todo = [...gameClubs.keys()].length ? [...new Set([...gameClubs.values()].flat())].filter(n => !resolved.has(n)) : [];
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
const P = 'PREFIX schema: <http://schema.org/>\nPREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>\nPREFIX p: <http://www.wikidata.org/prop/>\nPREFIX ps: <http://www.wikidata.org/prop/statement/>\nPREFIX pq: <http://www.wikidata.org/prop/qualifier/>\nPREFIX xsd: <http://www.w3.org/2001/XMLSchema#>\n';
const artURI = t => 'https://en.wikipedia.org/wiki/' + encodeURIComponent(t.replace(/ /g, '_'));

(async () => {
  const t0 = Date.now();
  const clubIds = Object.keys(CLUB_ART).filter(cid => gameClubs.has(cid));
  // candidats : union des 140 clubs, filtre permissif (pas de start OU start >= 2022-01-01)
  const union = new Map(); // normLabel|normTitle -> {label,title,start}
  const CHUNK = 35;
  for (let i = 0; i < clubIds.length; i += CHUNK) {
    const chunk = clubIds.slice(i, i + CHUNK);
    const vals = chunk.map(cid => '<' + artURI(CLUB_ART[cid]) + '>').join(' ');
    const q = P + 'SELECT DISTINCT ?clubArt ?name ?title ?start WHERE {\n'
      + '  VALUES ?clubArt { ' + vals + ' }\n'
      + '  ?clubArt schema:about ?club .\n'
      + '  ?player p:P54 ?st . ?st ps:P54 ?club .\n'
      + '  OPTIONAL { ?st pq:P580 ?start } FILTER(!BOUND(?start) || ?start >= "2022-01-01"^^xsd:dateTime)\n'
      + '  ?player rdfs:label ?name FILTER(LANG(?name) = "en")\n'
      + '  ?art schema:about ?player ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ?title .\n'
      + '}';
    let j = null;
    for (let t = 0; t < 4 && !j; t++) {
      try { j = await sparql(q); }
      catch (e) { console.log('SPARQL err: ' + e.message + ' retry'); await new Promise(r => setTimeout(r, 5000 * (t + 1))); }
    }
    if (!j) { console.log('ECHEC chunk ' + (i / CHUNK)); continue; }
    const rows = j.results.bindings;
    for (const r of rows) {
      const k = r.name.value.toLowerCase() + '|' + r.title.value.toLowerCase();
      const prev = union.get(k);
      if (!prev || (r.start && (!prev.start || r.start.value > prev.start))) {
        union.set(k, { label: r.name.value, title: r.title.value, start: r.start ? r.start.value : '' });
      }
    }
    console.log('chunk ' + (i / CHUNK) + ': +' + rows.length + ' lignes, union=' + union.size + ' (' + Math.round((Date.now() - t0) / 1000) + 's)');
    fs.writeFileSync(p.join(D, '_union.json'), JSON.stringify([...union.values()]));
  }
  const cands = [...union.values()];
  console.log('candidats uniques: ' + cands.length);

  // matching GLOBAL
  const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
  const byTok = new Map(); // token -> Set(index candidat)
  for (let ci = 0; ci < cands.length; ci++) {
    const c = cands[ci];
    const words = new Set([...norm(c.label).match(/[a-z0-9]{2,}/g) || [], ...norm(c.title).match(/[a-z0-9]{2,}/g) || []]);
    for (const w of words) {
      if (!byTok.has(w)) byTok.set(w, new Set());
      byTok.get(w).add(ci);
    }
  }
  const out = [];
  let ok = 0, amb = 0, none = 0;
  for (const gname of todo) {
    const toks = gname.split(/[\s'\u2019-]+/).map(t => norm(t)).filter(t => t.length > 1);
    if (!toks.length) continue;
    let sets = toks.map(t => byTok.get(t));
    if (sets.some(s => !s)) { none++; out.push({ name: gname, status: 'nomatch' }); continue; }
    let inter = sets[0];
    for (let k = 1; k < sets.length; k++) inter = new Set([...inter].filter(x => sets[k].has(x)));
    let hits = [...inter].map(ci => cands[ci]);
    if (hits.length === 0) { none++; out.push({ name: gname, status: 'nomatch' }); continue; }
    if (hits.length === 1) { out.push({ name: gname, title: hits[0].title, status: 'ok', src: 'wd-union' }); resolved.set(gname, hits[0].title); ok++; continue; }
    // plusieurs: label exact ou start le plus recent
    const exact = hits.filter(h => norm(h.label) === toks.join('') || norm(h.label) === norm(gname));
    hits.sort((a, b) => (b.start || '').localeCompare(a.start || ''));
    const topStart = hits[0] && hits[0].start, tied = hits.filter(h => (h.start || '') === (hits[0].start || ''));
    if (exact.length === 1) { out.push({ name: gname, title: exact[0].title, status: 'ok', src: 'wd-union' }); resolved.set(gname, exact[0].title); ok++; }
    else if (tied.length === 1 && topStart) { out.push({ name: gname, title: hits[0].title, status: 'ok', src: 'wd-union' }); resolved.set(gname, hits[0].title); ok++; }
    else { amb++; out.push({ name: gname, status: 'ambiguous', cands: hits.slice(0, 4).map(h => h.label + ' (' + h.start.slice(0, 10) + ') -> ' + h.title) }); }
  }
  fs.writeFileSync(p.join(D, 'titles-union.json'), JSON.stringify(out, null, 1));
  console.log('UNION MATCH: ok=' + ok + ' ambigus=' + amb + ' nomatch=' + none + ' en ' + Math.round((Date.now() - t0) / 1000) + 's');
})();
