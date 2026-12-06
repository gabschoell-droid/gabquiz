const fs = require('fs');
const D = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/input/faces-work';
const faces = JSON.parse(fs.readFileSync(D + '/wiki-faces-merged.json', 'utf8'));
const titles = JSON.parse(fs.readFileSync(D + '/wiki-titles-merged.json', 'utf8'));
const clubsJs = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/clubs.js', 'utf8');
// perimetre album: PL, LL, SA, BU, L1(Ligue 1), IC — pas CH/LO
const players = [];
const objs = clubsJs.match(/\{id:"[a-z0-9]+"[\s\S]*?squad:"[^"]*"\}/g) || [];
for (const o of objs) {
  const idm = o.match(/id:"([a-z0-9]+)"/), lgm = o.match(/lg:"([A-Z2]+)"/), clm = o.match(/club:"([^"]+)"/), sqm = o.match(/squad:"([^"]*)"/);
  if (!idm || !sqm || !clm) continue;
  if (idm[1] === 'ico') {
    for (const s of sqm[1].split(';')) { const t = s.split('|'); if (t[0]) players.push({ name: t[0], lg: 'IC' }); }
    continue;
  }
  // Ligue 1 : ids psg..lem -> lg inconnu dans le regex, detecter par id
  const L1 = ['psg','om','asm','lyo','losc','nic','rcl','ras','tfc','sb29','hac','aja','sco','fcl','pfc','srfc','tro','lem'];
  const lg = L1.includes(idm[1]) ? 'L1' : (lgm ? lgm[1] : '?');
  if (!['PL','LL','SA','BU','L1'].includes(lg)) continue;
  for (const s of sqm[1].split(';')) { const t = s.split('|'); if (t[0]) players.push({ name: t[0], lg }); }
}
console.log('ENTREES ALBUM (5 ligues + icones): ' + players.length);
let withFace = 0, noReal = 0, noGen = 0;
const noFaceNames = [];
for (const p of players) {
  if (faces[p.name]) { withFace++; continue; }
  if (titles[p.name]) noReal++; else { noGen++; noFaceNames.push(p.name + '(gen)'); }
}
console.log('avec photo: ' + withFace + ' (' + Math.round(100 * withFace / players.length) + '%)');
console.log('sans photo: ' + (players.length - withFace));
console.log('  vrais joueurs sans photo libre: ' + noReal);
console.log('  probablement generes: ' + noGen);
const byLg = {};
for (const p of players) {
  byLg[p.lg] = byLg[p.lg] || { tot: 0, no: 0 };
  byLg[p.lg].tot++;
  if (!faces[p.name]) byLg[p.lg].no++;
}
for (const [lg, s] of Object.entries(byLg)) console.log('  ' + lg + ': ' + (s.tot - s.no) + '/' + s.tot + ' (' + Math.round(100 * (s.tot - s.no) / s.tot) + '%)');
