// _mkl1.cjs — génère les scripts _l1-*.cjs depuis les versions _lg-* (adaptation Ligue 1 / français).
const fs = require('fs');
const p = require('path');
const D = __dirname;

const CLUB_ART_L1 = `const CLUB_ART = {
  psg: 'Paris Saint-Germain FC', om: 'Olympique de Marseille', asm: 'AS Monaco FC', lyo: 'Olympique Lyonnais',
  losc: 'LOSC Lille', nic: 'OGC Nice', rcl: 'RC Lens', ras: 'RC Strasbourg Alsace',
  tfc: 'Toulouse FC', sb29: 'Stade Brestois 29', hac: 'Le Havre AC', aja: 'AJ Auxerre',
  sco: 'Angers SCO', fcl: 'FC Lorient', pfc: 'Paris FC', srfc: 'Stade Rennais FC',
  tro: 'Troyes AC', lem: 'Le Mans FC'
};`;

const SEARCH_L1 = `const SEARCH = {
  psg: 'Paris Saint Germain', om: 'Marseille', asm: 'Monaco', lyo: 'Lyon',
  losc: 'Lille', nic: 'Nice', rcl: 'Lens', ras: 'Strasbourg',
  tfc: 'Toulouse', sb29: 'Brest', hac: 'Le Havre', aja: 'Auxerre',
  sco: 'Angers', fcl: 'Lorient', pfc: 'Paris FC', srfc: 'Rennes',
  tro: 'Troyes', lem: 'Le Mans'
};`;

const CITY_RX_L1 = `const CITY = {
  psg: /paris saint germain/, om: /marseille/, asm: /monaco/, lyo: /lyon/,
  losc: /lille/, nic: /nice/, rcl: /lens/, ras: /strasbourg/,
  tfc: /toulouse/, sb29: /brest/, hac: /havre/, aja: /auxerre/,
  sco: /angers/, fcl: /lorient/, pfc: /paris fc/, srfc: /rennes/,
  tro: /troyes/, lem: /le mans|mans/
};`;

const CITY_L1 = `const CITY = { psg: 'Paris Saint-Germain', om: 'Marseille', asm: 'Monaco', lyo: 'Lyon', losc: 'Lille', nic: 'Nice', rcl: 'Lens', ras: 'Strasbourg', tfc: 'Toulouse', sb29: 'Brest', hac: 'Le Havre', aja: 'Auxerre', sco: 'Angers', fcl: 'Lorient', pfc: 'Paris FC', srfc: 'Rennes', tro: 'Troyes', lem: 'Le Mans' };`;

const CLUB_FR = `const CLUB_FR = {
  psg: 'Paris Saint-Germain', om: 'Olympique de Marseille', asm: 'AS Monaco', lyo: 'Olympique lyonnais',
  losc: 'LOSC Lille', nic: 'OGC Nice', rcl: 'Racing Club de Lens', ras: 'Racing Club de Strasbourg Alsace',
  tfc: 'Toulouse FC', sb29: 'Stade brestois 29', hac: 'Le Havre AC', aja: 'AJ Auxerre',
  sco: 'Angers SCO', fcl: 'FC Lorient', pfc: 'Paris FC', srfc: 'Stade rennais FC',
  tro: 'Troyes AC', lem: 'Le Mans FC'
};`;

function gen(src, out, opts) {
  let c = fs.readFileSync(p.join(D, src), 'utf8');
  c = c.split('_lg-').join('_l1-');
  c = c.replace(/wiki-faces-lg\.json/g, 'wiki-faces-l1.json');
  c = c.replace(/'LL'/g, "'L1'");
  for (const [from, to] of (opts || [])) c = c.split(from).join(to);
  fs.writeFileSync(p.join(D, out), c);
  console.log(out + ': ' + c.length + ' octets');
}

// 1. sparql : CLUB_ART
let sparql = fs.readFileSync(p.join(D, '_lg-sparql.cjs'), 'utf8');
sparql = sparql.replace(/const CLUB_ART = \{[\s\S]*?\n\};/, CLUB_ART_L1);
sparql = sparql.split('_lg-').join('_l1-').replace(/'LL'/g, "'L1'");
fs.writeFileSync(p.join(D, '_l1-sparql.cjs'), sparql);
console.log('_l1-sparql.cjs');

// 2. match
gen('_lg-match.cjs', '_l1-match.cjs', []);

// 3. faces2 : fr en priorite
gen('_lg-faces2.cjs', '_l1-faces2.cjs', [
  ["const WIKIS = ['es', 'de', 'en', 'fr', 'it',", "const WIKIS = ['fr', 'es', 'de', 'en', 'it',"]
]);

// 4. tsdb2 : SEARCH + CITY
gen('_lg-tsdb2.cjs', '_l1-tsdb2.cjs', [
  [/const SEARCH = \{[\s\S]*?\n\};/, SEARCH_L1],
  [/const CITY = \{[\s\S]*?\n\};/, CITY_RX_L1]
]);

// 5. cats : fr.wikipedia + categories Joueur + decennies fr
gen('_lg-cats.cjs', '_l1-cats.cjs', [
  [/const CLUB_ES = \{[\s\S]*?\n\};/, CLUB_FR],
  ['es.wikipedia.org', 'fr.wikipedia.org'],
  ['CLUB_ES[cid]', 'CLUB_FR[cid]'],
  ['CLUB_ALT', 'CLUB_FR'],
  ["/Futbolistas del|Futbolistas de la|Futbolistas de (?!la)/", "/Joueur d/"],
  ['internacionales|Anexo', 'international|Internationaux'],
  ["'Categoría:Futbolistas del ' + CLUB_FR[cid]", "'Catégorie:Joueur du ' + CLUB_FR[cid]"],
  ['cat-P18', 'cat-P18'],
  ['schema:isPartOf <https://fr.wikipedia.org/>', 'schema:isPartOf <https://fr.wikipedia.org/>'],
  [/años 20\(1\|2\)/, 'années 20(1|2)'],
  ['Siglo XXI|S\\. XXI', 'XXI']
]);

// 6. lastresort : fr.wikipedia + CITY L1
gen('_lg-lastresort.cjs', '_l1-lastresort.cjs', [
  [/const CITY = \{[^}]*\};/, CITY_L1],
  ['es.wikipedia.org', 'fr.wikipedia.org'],
  ['lastresort-es', 'lastresort-fr']
]);

// 7. wdsearch
gen('_lg-wdsearch.cjs', '_l1-wdsearch.cjs', []);

// init
fs.writeFileSync(p.join(D, 'wiki-faces-l1.json'), '{}');
fs.writeFileSync(p.join(D, '_l1-src.json'), '{}');
console.log('init OK');
