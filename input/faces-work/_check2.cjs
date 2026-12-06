const fs = require('fs');
const D = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/input/faces-work';
const faces = JSON.parse(fs.readFileSync(D + '/wiki-faces-merged.json', 'utf8'));
const titles = JSON.parse(fs.readFileSync(D + '/wiki-titles-merged.json', 'utf8'));
for (const n of ['Orbán', 'Baldé', 'Balde', 'Keita Baldé', 'I. Baldé']) {
  console.log(n + '\n  titre: ' + titles[n] + '\n  visage: ' + (faces[n] || 'ABSENT'));
}
// cle avec espace bizarre
for (const k of Object.keys(faces)) if (k !== k.trim() || k.includes('  ')) console.log('CLE ETRANGE: "' + k + '" => ' + faces[k]);
