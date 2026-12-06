const fs = require('fs');
const D = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/input/faces-work';
const faces = JSON.parse(fs.readFileSync(D + '/wiki-faces-merged.json', 'utf8'));
const titles = JSON.parse(fs.readFileSync(D + '/wiki-titles-merged.json', 'utf8'));
const clubsJs = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/clubs.js', 'utf8');
const players = [];
for (const o of clubsJs.match(/\{id:"[a-z0-9]+"[\s\S]*?squad:"[^"]*"\}/g) || []) {
  const clm = o.match(/club:"([^"]+)"/), lgm = o.match(/lg:"([A-Z2]+)"/), sqm = o.match(/squad:"([^"]*)"/);
  if (!clm || !sqm) continue;
  for (const s of sqm[1].split(';')) {
    const t = s.split('|');
    if (t[0]) players.push({ name: t[0], club: clm[1], lg: lgm ? lgm[1] : '?' });
  }
}
const total = players.length;
let uniqNames = new Set(players.map(p => p.name));
let withFace = 0, noFaceReal = [], noFaceGenerated = [];
for (const p of players) {
  if (faces[p.name]) { withFace++; continue; }
  if (titles[p.name]) noFaceReal.push(p.name + ' @' + p.club);
  else noFaceGenerated.push(p.name + ' @' + p.club);
}
console.log('ENTREES (toutes ligues+clubs): ' + total);
console.log('noms uniques: ' + uniqNames.size);
console.log('avec photo: ' + withFace + ' (' + Math.round(100 * withFace / total) + '%)');
console.log('sans photo: ' + (total - withFace));
console.log('  dont joueur REEL identifie (titre wiki connu, mais aucune photo libre trouvee): ' + noFaceReal.length);
console.log('  dont probablement joueur genere/sans article: ' + noFaceGenerated.length);
// par championnat
const byLg = {};
for (const p of players) {
  byLg[p.lg] = byLg[p.lg] || { tot: 0, no: 0 };
  byLg[p.lg].tot++;
  if (!faces[p.name]) byLg[p.lg].no++;
}
console.log('\npar championnat:');
for (const [lg, s] of Object.entries(byLg)) console.log('  ' + lg + ': ' + (s.tot - s.no) + '/' + s.tot + ' avec photo (' + Math.round(100 * (s.tot - s.no) / s.tot) + '%)');
fs.writeFileSync(D + '/_noface-list.json', JSON.stringify({ real: noFaceReal, generated: noFaceGenerated }, null, 1));
