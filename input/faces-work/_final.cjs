// Générateur final : src/data/wikiTitles.js + src/data/wikiFaces.js
// Sources : titres (titles-*.json + overrides) ; visages (pageimages en -> P18 Commons -> multilangues).
const fs = require('fs');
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

// titres : uniquement joueurs du jeu
const titles = {};
for (const n of players) if (resolved.has(n)) titles[n] = resolved.get(n);
console.log('wikiTitles: ' + Object.keys(titles).length + ' / ' + players.size + ' joueurs');

// visages
const thumbOf = new Map(JSON.parse(fs.readFileSync(p.join(D, '_thumbs.json'), 'utf8')));
const p18Of = new Map(fs.existsSync(p.join(D, '_p18.json')) ? JSON.parse(fs.readFileSync(p.join(D, '_p18.json'), 'utf8')) : []);
const faces = {};
let fromEn = 0, fromP18 = 0;
for (const [n, t] of Object.entries(titles)) {
  const u = thumbOf.get(t);
  if (u) { faces[n] = u.replace(/\?utm_[^"]*$/, ''); fromEn++; continue; }
  const f18 = p18Of.get(t);
  if (f18) { faces[n] = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(f18) + '?width=240'; fromP18++; }
}
// multilangues
const langFile = p.join(D, 'wiki-faces-lang.json');
if (fs.existsSync(langFile)) {
  for (const [n, u] of Object.entries(JSON.parse(fs.readFileSync(langFile, 'utf8')))) {
    if (titles[n] && !faces[n]) { faces[n] = u; }
  }
}
// overrides de visage (photo precise manuellement)
const faceOvFile = p.join(D, 'wiki-faces-override.json');
if (fs.existsSync(faceOvFile)) {
  for (const [n, u] of Object.entries(JSON.parse(fs.readFileSync(faceOvFile, 'utf8')))) {
    if (titles[n]) { faces[n] = u; console.log('override visage: ' + n); }
  }
}
// TheSportsDB (headshots pour les joueurs sans photo libre)
const tsdbFile = p.join(D, 'wiki-faces-tsdb.json');
if (fs.existsSync(tsdbFile)) {
  let nTsdb = 0;
  for (const [n, u] of Object.entries(JSON.parse(fs.readFileSync(tsdbFile, 'utf8')))) {
    if (players.has(n) && !faces[n]) { faces[n] = u; nTsdb++; }
  }
  console.log('tsdb: ' + nTsdb + ' visages');
}
// Bundesliga 100% (SPARQL club + pageimages multilingues + TSDB filtré club)
const lgFiles = ['wiki-faces-bu.json', 'wiki-faces-lg.json', 'wiki-faces-l1.json', 'wiki-faces-sa.json', 'wiki-faces-pl.json'];
for (const lgf of lgFiles) {
  const buFile = p.join(D, lgf);
  if (!fs.existsSync(buFile)) continue;
  let nBu = 0;
  for (const [n, u] of Object.entries(JSON.parse(fs.readFileSync(buFile, 'utf8')))) {
    if (players.has(n) && !faces[n]) { faces[n] = u; nBu++; }
  }
  console.log(lgf + ': ' + nBu + ' visages');
}
console.log('wikiFaces: ' + Object.keys(faces).length + ' (en: ' + fromEn + ', P18: ' + fromP18 + ', autres langues: ' + (Object.keys(faces).length - fromEn - fromP18) + ')');

const kt = Object.keys(titles).sort((a, b) => a.localeCompare(b));
const jsT = '// data/wikiTitles — nom de jeu -> titre de l\'article Wikipédia anglais du joueur.\n'
  + '// Généré automatiquement (résolution Wikidata/SPARQL) ; voir input/faces-work/.\n'
  + 'export const WIKI_TITLES = {' + kt.map(k => JSON.stringify(k) + ':' + JSON.stringify(titles[k])).join(',') + '};\n';
fs.writeFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/wikiTitles.js', jsT);

const kf = Object.keys(faces).sort((a, b) => a.localeCompare(b));
const jsF = '// data/wikiFaces — nom de jeu -> URL de la vignette Wikipédia (photo réelle du joueur).\n'
  + '// Généré automatiquement (pageimages en + P18 Commons + autres langues) ; voir input/faces-work/.\n'
  + 'export const WIKI_FACES = {' + kf.map(k => JSON.stringify(k) + ':' + JSON.stringify(faces[k])).join(',') + '};\n';
fs.writeFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/wikiFaces.js', jsF);
fs.writeFileSync(p.join(D, 'wiki-faces-merged.json'), JSON.stringify(faces, null, 1));
fs.writeFileSync(p.join(D, 'wiki-titles-merged.json'), JSON.stringify(titles, null, 1));
console.log('ecrit: wikiTitles.js (' + jsT.length + ' o), wikiFaces.js (' + jsF.length + ' o)');
