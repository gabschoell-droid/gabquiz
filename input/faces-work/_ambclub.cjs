const fs = require('fs');
const D = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/input/faces-work';
const clubsJs = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/clubs.js', 'utf8');
const nameClub = new Map();
for (const o of clubsJs.match(/\{id:"[a-z0-9]+"[\s\S]*?squad:"[^"]*"\}/g) || []) {
  const clm = o.match(/club:"([^"]+)"/), sqm = o.match(/squad:"([^"]*)"/);
  if (!clm || !sqm) continue;
  for (const s of sqm[1].split(';')) { const n0 = s.split('|')[0]; if (n0 && !nameClub.has(n0)) nameClub.set(n0, clm[1]); }
}
const j = JSON.parse(fs.readFileSync(D + '/titles-full.json', 'utf8'));
for (const x of j.filter(x => x.status === 'ambiguous')) {
  console.log(x.name + ' @ ' + nameClub.get(x.name) + ' :: ' + x.cands.slice(0, 3).join(' | '));
}
