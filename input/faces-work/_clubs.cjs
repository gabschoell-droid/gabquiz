const fs = require('fs');
const clubsJs = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/clubs.js', 'utf8');
const clubs = [];
for (const o of clubsJs.match(/\{id:"[a-z0-9]+"[\s\S]*?squad:"[^"]*"\}/g) || []) {
  const idm = o.match(/id:"([a-z0-9]+)"/), lgm = o.match(/lg:"([A-Z2]+)"/), clm = o.match(/club:"([^"]+)"/), sqm = o.match(/squad:"([^"]*)"/);
  if (!idm || !sqm) continue;
  const squad = sqm[1].split(';').filter(x => x.split('|')[0]).map(x => x.split('|')[0]);
  clubs.push({ id: idm[1], lg: lgm ? lgm[1] : '?', club: clm ? clm[1] : '?', n: squad.length });
}
const byLg = {};
for (const c of clubs) (byLg[c.lg] = byLg[c.lg] || []).push(c);
for (const [lg, arr] of Object.entries(byLg)) console.log(lg + ': ' + arr.length + ' clubs, ' + arr.reduce((s, c) => s + c.n, 0) + ' joueurs');
console.log('---');
console.log(clubs.map(c => c.lg + '|' + c.id + '|' + c.club + '|' + c.n).join('\n'));
