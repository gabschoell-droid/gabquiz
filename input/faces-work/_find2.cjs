const fs = require('fs');
const src = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/clubs.js', 'utf8');
const players = JSON.parse(fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/input/faces-work/wiki-titles-merged.json', 'utf8'));
const faces = JSON.parse(fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/input/faces-work/wiki-faces-merged.json', 'utf8'));
const re = new RegExp('Balde|Baldé|Orban', 'i');
const objs = src.match(/\{id:"[a-z0-9]+"[\s\S]*?squad:"[^"]*"\}/g) || [];
for (const o of objs) {
  const sq = o.match(/squad:"([^"]*)"/), cl = o.match(/club:"([^"]+)"/), idm = o.match(/id:"([a-z0-9]+)"/);
  if (!sq || !cl) continue;
  for (const s of sq[1].split(';')) {
    const n0 = s.split('|')[0];
    if (re.test(n0)) console.log(n0 + ' @ ' + cl[1] + ' (' + idm[1] + ') | titre: ' + (players[n0] || 'ABSENT') + ' | visage: ' + (faces[n0] ? 'oui' : 'non'));
  }
}
// NAT_OF pour Balde/Orban
const pl = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/players.js', 'utf8');
for (const nm of ['Baldé', 'Balde', 'Orban']) {
  const m = pl.match(new RegExp('"' + nm + '":("[^"]+"|"\\\\ud83c[^,]+)'));
  console.log('NAT_OF[' + nm + '] = ' + (m ? m[1].slice(0, 8) : 'absent'));
}
