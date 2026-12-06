// _mksapl.cjs — génère les scripts _sa-* et _pl-* depuis les templates _l1-*.
const fs = require('fs');
const p = require('path');
const D = __dirname;

const CLUB_ART_SA = `const CLUB_ART = {
  int: 'Inter Milan', mi: 'AC Milan', juv: 'Juventus FC', nap: 'SSC Napoli',
  ata: 'Atalanta BC', rom: 'AS Roma', laz: 'SS Lazio', fio: 'ACF Fiorentina',
  bol: 'Bologna FC 1909', tor: 'Torino FC', udi: 'Udinese Calcio', gen: 'Genoa CFC',
  cag: 'Cagliari Calcio', com: 'Como 1907', par: 'Parma Calcio 1913', lec: 'US Lecce',
  sas: 'US Sassuolo Calcio', ven: 'Venezia FC', fro: 'Frosinone Calcio', mza: 'AC Monza'
};`;

const CLUB_ART_PL = `const CLUB_ART = {
  ars: 'Arsenal F.C.', mci: 'Manchester City F.C.', liv: 'Liverpool F.C.', che: 'Chelsea F.C.',
  mun: 'Manchester United F.C.', tot: 'Tottenham Hotspur F.C.', new: 'Newcastle United F.C.', avl: 'Aston Villa F.C.',
  bha: 'Brighton & Hove Albion F.C.', cov: 'Coventry City F.C.', cry: 'Crystal Palace F.C.', eve: 'Everton F.C.',
  ful: 'Fulham F.C.', bre: 'Brentford F.C.', nfo: 'Nottingham Forest F.C.', bou: 'AFC Bournemouth',
  ips: 'Ipswich Town F.C.', lee: 'Leeds United F.C.', sun: 'Sunderland A.F.C.', hul: 'Hull City A.F.C.'
};`;

const SEARCH_SA = `const SEARCH = {
  int: 'Inter Milan', mi: 'AC Milan', juv: 'Juventus', nap: 'Napoli', ata: 'Atalanta',
  rom: 'Roma', laz: 'Lazio', fio: 'Fiorentina', bol: 'Bologna', tor: 'Torino',
  udi: 'Udinese', gen: 'Genoa', cag: 'Cagliari', com: 'Como', par: 'Parma',
  lec: 'Lecce', sas: 'Sassuolo', ven: 'Venezia', fro: 'Frosinone', mza: 'Monza'
};`;

const SEARCH_PL = `const SEARCH = {
  ars: 'Arsenal', mci: 'Manchester City', liv: 'Liverpool', che: 'Chelsea',
  mun: 'Manchester United', tot: 'Tottenham', new: 'Newcastle', avl: 'Aston Villa',
  bha: 'Brighton', cov: 'Coventry', cry: 'Crystal Palace', eve: 'Everton',
  ful: 'Fulham', bre: 'Brentford', nfo: 'Nottingham Forest', bou: 'Bournemouth',
  ips: 'Ipswich', lee: 'Leeds', sun: 'Sunderland', hul: 'Hull City'
};`;

const CITY_RX_SA = `const CITY = {
  int: /inter/, mi: /ac milan|^milan/, juv: /juventus/, nap: /napoli/,
  ata: /atalanta/, rom: /roma/, laz: /lazio/, fio: /fiorentina/,
  bol: /bologna/, tor: /torino/, udi: /udinese/, gen: /genoa/,
  cag: /cagliari/, com: /como/, par: /parma/, lec: /lecce/,
  sas: /sassuolo/, ven: /venezia/, fro: /frosinone/, mza: /monza/
};`;

const CITY_RX_PL = `const CITY = {
  ars: /arsenal/, mci: /manchester city/, liv: /liverpool/, che: /chelsea/,
  mun: /manchester united/, tot: /tottenham|spurs/, new: /newcastle/, avl: /aston villa/,
  bha: /brighton/, cov: /coventry/, cry: /crystal palace/, eve: /everton/,
  ful: /fulham/, bre: /brentford/, nfo: /nottingham forest/, bou: /bournemouth/,
  ips: /ipswich/, lee: /leeds/, sun: /sunderland/, hul: /hull/
};`;

function genFromTpl(tpl, out, prefixNew, lgCode, opts) {
  let c = fs.readFileSync(p.join(D, tpl), 'utf8');
  c = c.split('_l1-').join('_' + prefixNew + '-');
  c = c.replace(/wiki-faces-l1\.json/g, 'wiki-faces-' + prefixNew + '.json');
  c = c.replace(/'L1'/g, "'" + lgCode + "'");
  for (const [from, to] of (opts || [])) c = c.split(from).join(to);
  fs.writeFileSync(p.join(D, out), c);
  console.log(out + ': ' + c.length + ' octets');
}

for (const cfg of [
  { pre: 'sa', lg: 'SA', art: CLUB_ART_SA, search: SEARCH_SA, cityrx: CITY_RX_SA, wikisFrom: "const WIKIS = ['fr', 'es', 'de', 'en', 'it',", wikisTo: "const WIKIS = ['it', 'en', 'es', 'fr', 'de'," },
  { pre: 'pl', lg: 'PL', art: CLUB_ART_PL, search: SEARCH_PL, cityrx: CITY_RX_PL, wikisFrom: "const WIKIS = ['fr', 'es', 'de', 'en', 'it',", wikisTo: "const WIKIS = ['en', 'fr', 'es', 'de', 'it'," }
]) {
  // sparql
  let sparql = fs.readFileSync(p.join(D, '_l1-sparql.cjs'), 'utf8');
  sparql = sparql.replace(/const CLUB_ART = \{[\s\S]*?\n\};/, cfg.art);
  sparql = sparql.split('_l1-').join('_' + cfg.pre + '-').replace(/'L1'/g, "'" + cfg.lg + "'");
  fs.writeFileSync(p.join(D, '_' + cfg.pre + '-sparql.cjs'), sparql);
  console.log('_' + cfg.pre + '-sparql.cjs');
  // match
  genFromTpl('_l1-match.cjs', '_' + cfg.pre + '-match.cjs', cfg.pre, cfg.lg);
  // faces2 (WIKIS + pas d'accents host particuliers)
  genFromTpl('_l1-faces2.cjs', '_' + cfg.pre + '-faces2.cjs', cfg.pre, cfg.lg, [[cfg.wikisFrom, cfg.wikisTo]]);
  // tsdb2
  genFromTpl('_l1-tsdb2.cjs', '_' + cfg.pre + '-tsdb2.cjs', cfg.pre, cfg.lg, [
    [/const SEARCH = \{[\s\S]*?\n\};/, cfg.search],
    [/const CITY = \{[\s\S]*?\n\};/, cfg.cityrx]
  ]);
  // wdsearch
  genFromTpl('_l1-wdsearch.cjs', '_' + cfg.pre + '-wdsearch.cjs', cfg.pre, cfg.lg);
  // init
  fs.writeFileSync(p.join(D, 'wiki-faces-' + cfg.pre + '.json'), '{}');
  fs.writeFileSync(p.join(D, '_' + cfg.pre + '-src.json'), '{}');
}
console.log('OK');
