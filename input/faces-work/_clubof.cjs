const fs = require('fs');
const t = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/clubs.js', 'utf8');
const objs = t.match(/\{id:"[a-z0-9]+"[\s\S]*?squad:"[^"]*"\}/g) || [];
for (const nm of ['Johnston', 'Bellingham', 'De Paul', 'Pherai', 'Gabriel', 'Doué', 'Bayindir', 'Piroe', 'Llorente', 'Ruiz', 'M. Kim']) {
  for (const c of objs) {
    const sq = c.match(/squad:"([^"]*)"/), cl = c.match(/club:"([^"]+)"/);
    if (sq && sq[1].split(';').some(x => x.split('|')[0] === nm)) { console.log(nm + ' @ ' + cl[1]); break; }
  }
}
