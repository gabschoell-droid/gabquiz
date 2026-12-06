const fs = require('fs');
const D = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/input/faces-work';
const faces = JSON.parse(fs.readFileSync(D + '/wiki-faces-merged.json', 'utf8'));
const titles = JSON.parse(fs.readFileSync(D + '/wiki-titles-merged.json', 'utf8'));
const clubsJs = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/clubs.js', 'utf8');
const objs = clubsJs.match(/\{id:"[a-z0-9]+"[\s\S]*?squad:"[^"]*"\}/g) || [];
const out = { IC: [], PL: [], SA: [] };
for (const o of objs) {
  const idm = o.match(/id:"([a-z0-9]+)"/), lgm = o.match(/lg:"([A-Z2]+)"/), clm = o.match(/club:"([^"]+)"/), sqm = o.match(/squad:"([^"]*)"/);
  if (!idm || !sqm || !clm) continue;
  const lg = idm[1] === 'ico' ? 'IC' : (lgm ? lgm[1] : null);
  if (!out[lg]) continue;
  for (const s of sqm[1].split(';')) {
    const t = s.split('|');
    if (!t[0] || faces[t[0]]) continue;
    out[lg].push(clm[1] + ' | ' + t[0] + ' | ' + t[1] + ' | ' + t[2] + (titles[t[0]] ? ' | TITRE: ' + titles[t[0]] : ' | SANS TITRE'));
  }
}
for (const lg of ['IC', 'PL', 'SA']) {
  console.log('=== ' + lg + ' : ' + out[lg].length + ' manquants ===');
  out[lg].sort().forEach(l => console.log(l));
}
fs.writeFileSync(D + '/_missing-big3.json', JSON.stringify(out, null, 1));
