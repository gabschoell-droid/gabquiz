// Fusionne tous les titres résolus -> src/data/wikiTitles.js
const fs = require('fs');
const p = require('path');
const D = __dirname;

const players = new Map();
const clubsJs = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/clubs.js', 'utf8');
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

// ne garder que les noms qui existent vraiment dans le jeu
let kept = 0, dropped = 0;
const out = {};
for (const [k, v] of resolved) {
  if (players.has(k)) { out[k] = v; kept++; }
  else dropped++;
}
const names = [...players.keys()];
const missing = names.filter(n => !out[n]);
console.log('titres conservés: ' + kept + ', hors-jeu ignorés: ' + dropped);
console.log('joueurs: ' + names.length + ', avec titre: ' + kept + ', sans: ' + missing.length);

// écrire wikiTitles.js (clés triées)
const keys = Object.keys(out).sort((a, b) => a.localeCompare(b));
const body = keys.map(k => JSON.stringify(k) + ':' + JSON.stringify(out[k])).join(',');
const js = '// data/wikiTitles — nom de jeu -> titre de l\'article Wikipédia anglais du joueur.\n'
  + '// Généré automatiquement (résolution API MediaWiki) ; voir input/faces-work/.\n'
  + 'export const WIKI_TITLES = {' + body + '};\n';
fs.writeFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/wikiTitles.js', js);
fs.writeFileSync(p.join(D, 'wiki-titles-merged.json'), JSON.stringify(out, null, 1));
console.log('src/data/wikiTitles.js ecrit: ' + keys.length + ' entrees, ' + js.length + ' octets');
console.log('sans titre (fallback runtime ou visage genere): ' + missing.length);
