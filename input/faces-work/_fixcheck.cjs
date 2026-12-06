const fs = require('fs');
const D = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/input/faces-work';
const titles = JSON.parse(fs.readFileSync(D + '/wiki-titles-merged.json', 'utf8'));
const faces = JSON.parse(fs.readFileSync(D + '/wiki-faces-merged.json', 'utf8'));
const names = ['Baldé','Icardi','Diakhaby','Bernabè','Carboni','Chaïbi','Amiri','Arcus','Traoré','Dahmen','Adams','Cremaschi','Vásquez','Berger','Diao','Touré','Mane','De Cat','D. Köhn','Asllani','Mensah','Lasme','Petkov','Nadir','Omari','Becker','Sigur','Gill','Hidalgo','Lefort','I. Jensen','S. Faye','Mbemba','Tamari','Diawara','Diaz','Torrente','B. Kamara','Topp','Bacher','Philippe','Touba','Keitel','Ibrahimović','Banks','M. Diop','Orbán'];
let noFace = [];
for (const n of names) {
  const ok = !!faces[n];
  if (!ok) noFace.push(n + ' => ' + (titles[n] || 'PAS DE TITRE'));
  console.log((ok ? 'OK    ' : 'NOFACE') + ' ' + n + ' => ' + (titles[n] || '—') + (ok ? '' : ''));
}
console.log('\nSANS VISAGE: ' + noFace.length);
