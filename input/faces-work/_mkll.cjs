// _mkll.cjs — génère les scripts _lg-*.cjs depuis les versions _bu-* (adaptation La Liga / espagnol).
const fs = require('fs');
const p = require('path');
const D = __dirname;

const CLUB_ART_LL = `const CLUB_ART = {
  rma: 'Real Madrid CF', bar: 'FC Barcelona', atm: 'Atlético Madrid', ath: 'Athletic Bilbao',
  vil: 'Villarreal CF', bet: 'Real Betis', rso: 'Real Sociedad', val: 'Valencia CF',
  sev: 'Sevilla FC', cel: 'RC Celta de Vigo', ray: 'Rayo Vallecano', osa: 'CA Osasuna',
  rac: 'Racing de Santander', dep: 'Deportivo de La Coruña', mal: 'Málaga CF', get: 'Getafe CF',
  esp: 'RCD Espanyol', ala: 'Deportivo Alavés', lev: 'Levante UD', elc: 'Elche CF'
};`;

const SEARCH_TSDB_LL = `const SEARCH = {
  rma: 'Real Madrid', bar: 'Barcelona', atm: 'Atletico Madrid', ath: 'Athletic Bilbao',
  vil: 'Villarreal', bet: 'Real Betis', rso: 'Real Sociedad', val: 'Valencia',
  sev: 'Sevilla', cel: 'Celta Vigo', ray: 'Rayo Vallecano', osa: 'Osasuna',
  rac: 'Racing Santander', dep: 'Deportivo La Coruna', mal: 'Malaga', get: 'Getafe',
  esp: 'Espanyol', ala: 'Alaves', lev: 'Levante', elc: 'Elche'
};`;

const CITY_LL = `const CITY = { rma: 'Real Madrid', bar: 'Barcelona', atm: 'Atlético', ath: 'Athletic', vil: 'Villarreal', bet: 'Betis', rso: 'Real Sociedad', val: 'Valencia', sev: 'Sevilla', cel: 'Celta', ray: 'Rayo Vallecano', osa: 'Osasuna', rac: 'Racing Santander', dep: 'Deportivo', mal: 'Málaga', get: 'Getafe', esp: 'Espanyol', ala: 'Alavés', lev: 'Levante', elc: 'Elche' };`;

const CITY_RX_LL = `const CITY = {
  rma: /real madrid/, bar: /barcelona/, atm: /atletico|atlético|atletico madrid/, ath: /bilbao|athletic/,
  vil: /villarreal/, bet: /betis/, rso: /sociedad/, val: /^valencia|valencia/, sev: /sevilla/,
  cel: /celta|vigo/, ray: /rayo/, osa: /osasuna/, rac: /racing|santander/, dep: /deportivo|coruna/,
  mal: /malaga|málaga/, get: /getafe/, esp: /espanyol/, ala: /alaves|alavés/, lev: /levante/, elc: /elche/
};`;

const CLUB_CAT_LL = `const CLUB_ES = {
  rma: 'Real Madrid Club de Fútbol', bar: 'Fútbol Club Barcelona', atm: 'Club Atlético de Madrid', ath: 'Athletic Club',
  vil: 'Villarreal Club de Fútbol', bet: 'Real Betis Balompié', rso: 'Real Sociedad de Fútbol', val: 'Valencia Club de Fútbol',
  sev: 'Sevilla Fútbol Club', cel: 'Real Club Celta de Vigo', ray: 'Rayo Vallecano de Madrid', osa: 'Club Atlético Osasuna',
  rac: 'Real Racing Club de Santander', dep: 'Real Club Deportivo de La Coruña', mal: 'Málaga Club de Fútbol', get: 'Getafe Club de Fútbol',
  esp: 'Real Club Deportivo Espanyol', ala: 'Deportivo Alavés', lev: 'Levante Unión Deportiva', elc: 'Elche Club de Fútbol'
};`;

function gen(srcFile, outFile, opts) {
  let c = fs.readFileSync(p.join(D, srcFile), 'utf8');
  c = c.split('_bu-').join('_lg-');
  c = c.replace(/wiki-faces-bu\.json/g, 'wiki-faces-lg.json');
  c = c.replace(/_bu-src\.json/g, '_lg-src.json');
  c = c.replace(/'BU'/g, "'LL'");
  for (const [from, to] of (opts || [])) c = c.split(from).join(to);
  fs.writeFileSync(p.join(D, outFile), c);
  console.log(outFile + ': ' + c.length + ' octets');
}

// 1. sparql : remplacer CLUB_ART (bloc const CLUB_ART = {...};)
let sparql = fs.readFileSync(p.join(D, '_bu-sparql.cjs'), 'utf8');
sparql = sparql.replace(/const CLUB_ART = \{[\s\S]*?\n\};/, CLUB_ART_LL);
sparql = sparql.split('_bu-').join('_lg-').replace(/'BU'/g, "'LL'");
fs.writeFileSync(p.join(D, '_lg-sparql.cjs'), sparql);
console.log('_lg-sparql.cjs');

// 2. match (filtrage lg)
gen('_bu-match.cjs', '_lg-match.cjs', []);

// 3. faces2 (P18+sitelinks+pageimages+tsdb local) — priorite es
gen('_bu-faces2.cjs', '_lg-faces2.cjs', [
  ["const WIKIS = ['de', 'en', 'fr', 'it', 'es',", "const WIKIS = ['es', 'de', 'en', 'fr', 'it',"]
]);

// 4. tsdb2 : SEARCH + CITY + commentaire
gen('_bu-tsdb2.cjs', '_lg-tsdb2.cjs', [
  [/const SEARCH = \{[\s\S]*?\n\};/, SEARCH_TSDB_LL],
  [/const CITY = \{[\s\S]*?\n\};/, CITY_RX_LL]
]);

// 5. cats : es.wikipedia + Categoría + CLUB_ES + pagination conservee
gen('_bu-cats.cjs', '_lg-cats.cjs', [
  [/const CLUB_DE = \{[\s\S]*?\n\};/, CLUB_CAT_LL],
  ['de.wikipedia.org', 'es.wikipedia.org'],
  ['Kategorie:Fußballspieler (', 'Categoría:Futbolistas del '],
  ['CLUB_DE[cid]', 'CLUB_ES[cid]'],
  ["cid === 'svw' ? 'Kategorie:Fußballspieler (Werder Bremen)' : null", 'null']
]);

// 6. lastresort (full-text) : es.wikipedia + CITY espagnol
gen('_bu-lastresort.cjs', '_lg-lastresort.cjs', [
  [/const CITY = \{[\s\S]*?\n\};/, CITY_LL],
  [/const CLUB_DE = \{[\s\S]*?\n\};/, CLUB_CAT_LL],
  ['de.wikipedia.org', 'es.wikipedia.org'],
  ['CLUB_DE[f.cid]', 'CITY[f.cid].length ? CLUB_ES[f.cid] : CLUB_ES[f.cid]'],
  ['CLUB_DE', 'CLUB_ES']
]);

// 7. wdsearch : identique (filtres generiques)
gen('_bu-wdsearch.cjs', '_lg-wdsearch.cjs', []);
console.log('OK');
