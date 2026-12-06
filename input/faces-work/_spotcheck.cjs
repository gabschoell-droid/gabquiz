const fs = require('fs');
const t = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/wikiFaces.js', 'utf8');
for (const n of ['Haaland', 'Bellingham', 'Pelé', 'De Paul', 'Aarons', 'Max Aarons']) {
  const m = t.match(new RegExp('"' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '":"([^"]+)"'));
  console.log(n + ' => ' + (m ? m[1].slice(0, 100) : 'ABSENT'));
}
const tt = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/wikiTitles.js', 'utf8');
for (const n of ['Haaland', 'Aarons', 'Saliba']) {
  const m = tt.match(new RegExp('"' + n + '":"([^"]+)"'));
  console.log('titre ' + n + ' => ' + (m ? m[1] : 'ABSENT'));
}
console.log('entrees faces: ' + (t.match(/https?:/g) || []).length);
console.log('entrees titres: ' + (tt.match(/":"/g) || []).length);
