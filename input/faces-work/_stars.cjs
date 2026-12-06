const fs = require('fs');
const D = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/input/faces-work';
const clubsJs = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/clubs.js', 'utf8');
const titles = JSON.parse(fs.readFileSync(D + '/wiki-titles-merged.json', 'utf8'));
const out = [];
const seen = new Set();
for (const o of clubsJs.match(/\{id:"[a-z0-9]+"[\s\S]*?squad:"[^"]*"\}/g) || []) {
  const clm = o.match(/club:"([^"]+)"/), sqm = o.match(/squad:"([^"]*)"/);
  if (!clm || !sqm) continue;
  for (const s of sqm[1].split(';')) {
    const t = s.split('|');
    const name = t[0], rating = parseInt(t[t.length - 1], 10);
    if (!name || rating < 82 || seen.has(name)) continue;
    seen.add(name);
    out.push(name + ' @' + clm[1] + ' => ' + (titles[name] || 'SANS TITRE'));
  }
}
out.sort((a, b) => parseInt(b.match(/\[(\d+)\]/) || a.localeCompare(b)));
console.log(out.length + ' stars:');
out.forEach(l => console.log(l));
