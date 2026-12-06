// Analyse : joueurs Bundesliga du jeu -> couverture actuelle dans wikiFaces.js
const fs = require('fs');
const ROOT = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini';
const clubsJs = fs.readFileSync(ROOT + '/src/data/clubs.js', 'utf8');
const faces = fs.readFileSync(ROOT + '/src/data/wikiFaces.js', 'utf8');

// extraire WIKI_FACES (une seule grosse ligne JSON-like)
const fm = faces.match(/export const WIKI_FACES = \{([\s\S]*?)\};/);
const facesMap = {};
if (fm) {
  const re = /"((?:[^"\\]|\\.)*)":"((?:[^"\\]|\\.)*)"/g;
  let m;
  while ((m = re.exec(fm[1]))) facesMap[JSON.parse('"' + m[1] + '"')] = JSON.parse('"' + m[2] + '"');
}

const lgCode = process.argv[2] || 'BU';
const clubs = [];
for (const o of clubsJs.match(/\{id:"[a-z0-9]+"[\s\S]*?squad:"[^"]*"\}/g) || []) {
  const lg = (o.match(/lg:"([^"]+)"/) || [])[1];
  if (lg !== lgCode) continue;
  const id = (o.match(/id:"([^"]+)"/) || [])[1];
  const club = (o.match(/club:"([^"]+)"/) || [])[1];
  const squad = (o.match(/squad:"([^"]*)"/) || [])[1];
  const names = squad.split(';').map(s => s.split('|')[0]).filter(Boolean);
  clubs.push({ id, club, names });
}

let total = 0, withFace = 0;
const missing = [];
for (const c of clubs) {
  const miss = c.names.filter(n => !facesMap[n]);
  total += c.names.length;
  withFace += c.names.length - miss.length;
  miss.forEach(n => missing.push(n + ' @' + c.club));
}
console.log('ligue ' + lgCode + ': ' + clubs.length + ' clubs, ' + total + ' joueurs');
console.log('avec photo: ' + withFace + ' (' + Math.round(100 * withFace / total) + '%), sans photo: ' + missing.length);
console.log('--- MANQUANTS ---');
missing.forEach(x => console.log(x));
