// Résolution par Wikidata SPARQL v2 : titres de clubs vérifiés + filtre de date obligatoire.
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
// variantes à essayer si le titre principal ne marche pas
const CLUB_ALT = {
  dep: ["Deportivo de La Coruña", "Deportivo de la Coruña", "RC Deportivo de La Coruña", "Real Club Deportivo de La Coruña", "Deportivo La Coruña", "Depor"],
  tsg: ["TSG 1899 Hoffenheim", "TSG Hoffenheim"],
  losc: ["Lille OSC", "LOSC Lille"],
  srfc: ["Stade Rennais FC", "Stade Rennais F.C.", "Stade Rennais Football Club"],
  psg: ["Paris Saint-Germain FC", "Paris Saint-Germain F.C."],
  tro: ["ES Troyes AC", "ESTAC Troyes", "Troyes AC"],
  cel: ["RC Celta de Vigo", "Celta de Vigo"],
  com: ["Como 1907", "Como 1907 S.p.A."],
  mza: ["AC Monza", "A.C. Monza", "Monza"],
  int: ["Inter Milan", "Inter Milan"],
  bay: ["FC Bayern Munich", "Bayern Munich", "FC Bayern München"],
  koe: ["1. FC Köln", "1. FC Koeln"],
  m05: ["1. FSV Mainz 05", "Mainz 05"],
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
console.log('deja resolus: ' + resolved.size);

function sparql(query) {
  return new Promise((res, rej) => {
    const body = 'query=' + encodeURIComponent(query);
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
const P = 'PREFIX schema: <http://schema.org/>\nPREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>\nPREFIX p: <http://www.wikidata.org/prop/>\nPREFIX ps: <http://www.wikidata.org/prop/statement/>\nPREFIX pq: <http://www.wikidata.org/prop/qualifier/>\nPREFIX xsd: <http://www.w3.org/2001/XMLSchema#>\n';
const artURI = t => 'https://en.wikipedia.org/wiki/' + encodeURIComponent(t.replace(/ /g, '_'));

async function probeClub(title) {
  const j = await sparql(P + 'SELECT ?lbl WHERE { <' + artURI(title) + '> schema:about ?club . ?club rdfs:label ?lbl FILTER(LANG(?lbl)="en") } LIMIT 1');
  return (j.results.bindings || []).length > 0;
}

(async () => {
  const t0 = Date.now();
  // 1) vérifier chaque titre de club (essayer variantes si besoin)
  const CLUB_URI = {};
  for (const [cid, title] of Object.entries(CLUB_ART)) {
    if (!gameClubs.has(cid)) continue;
    let okTitle = null;
    for (const t of [title, ...(CLUB_ALT[cid] || [])]) {
      try { if (await probeClub(t)) { okTitle = t; break; } } catch (e) { /* retry une fois */ try { if (await probeClub(t)) { okTitle = t; break; } } catch (e2) {} }
    }
    if (okTitle) CLUB_URI[cid] = okTitle; else console.log('CLUB SANS ARTICLE: ' + cid + ' (' + title + ')');
  }
  console.log('clubs verifies: ' + Object.keys(CLUB_URI).length + ' / ' + [...gameClubs.keys()].length + ' (' + Math.round((Date.now() - t0) / 1000) + 's)');

  // 2) requêtes par chunk avec filtre de date obligatoire
  const clubIds = Object.keys(CLUB_URI);
  const clubPlayers = new Map();
  const CHUNK = 35;
  for (let i = 0; i < clubIds.length; i += CHUNK) {
    const chunk = clubIds.slice(i, i + CHUNK);
    const vals = chunk.map(cid => '<' + artURI(CLUB_URI[cid]) + '>').join(' ');
    const q = P + 'SELECT DISTINCT ?clubArt ?name ?title ?start WHERE {\n'
      + '  VALUES ?clubArt { ' + vals + ' }\n'
      + '  ?clubArt schema:about ?club .\n'
      + '  ?player p:P54 ?st . ?st ps:P54 ?club .\n'
      + '  ?st pq:P580 ?start . FILTER(?start >= "2023-01-01"^^xsd:dateTime)\n'
      + '  ?player rdfs:label ?name FILTER(LANG(?name) = "en")\n'
      + '  ?art schema:about ?player ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ?title .\n'
      + '}';
    let j = null;
    for (let t = 0; t < 4 && !j; t++) {
      try { j = await sparql(q); }
      catch (e) { console.log('SPARQL err: ' + e.message + ' (retry ' + (t + 1) + ')'); await new Promise(r => setTimeout(r, 5000 * (t + 1))); }
    }
    if (!j) { console.log('ECHEC chunk ' + (i / CHUNK)); continue; }
    const rows = j.results.bindings;
    for (const r of rows) {
      const ct = r.clubArt.value.replace('https://en.wikipedia.org/wiki/', '');
      for (const cid of chunk) {
        if (encodeURIComponent(CLUB_URI[cid].replace(/ /g, '_')) === ct || CLUB_URI[cid].replace(/ /g, '_') === ct) {
          if (!clubPlayers.has(cid)) clubPlayers.set(cid, []);
          clubPlayers.get(cid).push({ label: r.name.value, title: r.title.value, start: r.start.value });
        }
      }
    }
    console.log('chunk ' + (i / CHUNK) + ': ' + rows.length + ' lignes (' + Math.round((Date.now() - t0) / 1000) + 's)');
    fs.writeFileSync(p.join(D, '_wikidata-raw.json'), JSON.stringify([...clubPlayers.entries()]));
  }

  // 3) matching
  const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
  const out = [];
  let ok = 0, amb = 0, none = 0;
  for (const [cid, names] of gameClubs) {
    const cands = clubPlayers.get(cid) || [];
    const best = new Map(); // dedupe par joueur (garder start max)
    for (const c of cands) {
      const k = norm(c.label) + '|' + norm(c.title);
      const prev = best.get(k);
      if (!prev || (c.start > prev.start)) best.set(k, c);
    }
    const candsD = [...best.values()];
    for (const gname of names) {
      if (resolved.has(gname)) continue;
      const toks = gname.split(/[\s'\u2019-]+/).map(t => norm(t)).filter(t => t.length > 1);
      if (!toks.length) continue;
      const hits = candsD.filter(c => toks.every(t => norm(c.label).includes(t) || norm(c.title).includes(t)));
      if (hits.length === 0) { none++; out.push({ name: gname, club: cid, status: 'nomatch' }); continue; }
      if (hits.length === 1) { out.push({ name: gname, title: hits[0].title, status: 'ok', src: 'wikidata' }); resolved.set(gname, hits[0].title); ok++; continue; }
      hits.sort((a, b) => (b.start || '').localeCompare(a.start || ''));
      const top = hits[0], second = hits[1];
      // un seul candidat avec le start le plus recent ? sinon ambigu
      const sameStart = hits.filter(h => (h.start || '') === (top.start || ''));
      if (sameStart.length === 1 && (top.start || '') > (second.start || '')) {
        out.push({ name: gname, title: top.title, status: 'ok', src: 'wikidata' }); resolved.set(gname, top.title); ok++;
      } else {
        amb++; out.push({ name: gname, club: cid, status: 'ambiguous', cands: hits.slice(0, 4).map(h => h.label + ' (' + (h.start || '').slice(0, 10) + ') -> ' + h.title) });
      }
    }
  }
  fs.writeFileSync(p.join(D, 'titles-wikidata.json'), JSON.stringify(out, null, 1));
  console.log('WIKIDATA v2: ok=' + ok + ' ambigus=' + amb + ' sans=' + none + ' en ' + Math.round((Date.now() - t0) / 1000) + 's');
})();
