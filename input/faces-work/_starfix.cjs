const fs = require('fs');
const t = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/wikiFaces.js', 'utf8');
const tt = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/wikiTitles.js', 'utf8');
for (const n of ['Vinícius', 'Mbappé', 'Gabriel', 'Van Dijk', 'Pulisic', 'Ruiz', 'M. Kim', 'Dimarco', 'Llorente', 'Doué', 'Johnston', 'Piroe', 'Bayindir']) {
  const m = tt.match(new RegExp('"' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '":"([^"]+)"'));
  const f = t.match(new RegExp('"' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '":"([^"]+)"'));
  console.log(n + ' | titre: ' + (m ? m[1] : 'ABSENT') + ' | visage: ' + (f ? 'OUI' : 'NON'));
}
