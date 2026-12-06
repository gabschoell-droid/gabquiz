const fs = require('fs');
const t = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/clubs.js', 'utf8');
const nSquad = (t.match(/squad:"/g) || []).length;
const nClub = (t.match(/\{id:"[a-z0-9]+",lg:"/g) || []).length;
const nClubAny = (t.match(/\{id:"[a-z0-9]+"/g) || []).length;
console.log('squad=:', nSquad, 'club{ id+lg:', nClub, 'club{ id:', nClubAny);
// où sont les squads sans {id:,lg: juste avant ?
const re = /\{id:"([a-z0-9]+)"[^]*?squad:"([^"]*)"/g;
// approche robuste : split par objets contenant squad
const objs = t.match(/\{id:"[a-z0-9]+"[\s\S]*?squad:"[^"]*"\}/g) || [];
console.log('objets club complets:', objs.length);
let cnt = 0; const names = new Set();
for (const o of objs) {
  const idm = o.match(/id:"([a-z0-9]+)"/), lgm = o.match(/lg:"([A-Z2]+)"/), clm = o.match(/club:"([^"]+)"/), sqm = o.match(/squad:"([^"]*)"/);
  if (!idm || !sqm) { console.log('OBJ INCOMPLET:', o.slice(0, 100)); continue; }
  cnt++;
  for (const s of sqm[1].split(';')) { const n0 = s.split('|')[0]; if (n0) names.add(n0); }
}
console.log('objets parsés:', cnt, 'noms uniques:', names.size);
// 2831 entries - combien d'entrées ?
let entries = 0;
for (const s of t.match(/squad:"([^"]*)"/g) || []) { const m = s.match(/squad:"([^"]*)"/); entries += m[1].split(';').filter(x => x.split('|')[0]).length; }
console.log('entrées totales (match global):', entries);
