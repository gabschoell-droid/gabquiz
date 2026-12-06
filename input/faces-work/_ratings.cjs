const fs = require('fs');
const src = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/clubs.js', 'utf8');
const names = ['Cherif','Berger','Araujo','Campbell','Bakayoko','Mensah','M. Sarr','Vásquez','Diao','Touré','Mane','Becker','Topp','De Cat','Asllani','D. Köhn','Banks','Keitel','Ibrahimović','Omari','Nadir','Petkov','Ljubičić','Lasme','Sigur','Beach','Philippe','Bacher','Gill','Hidalgo','Touba','M. Diop','Senaya','Maddy','Lefort','B. Kamara','I. Jensen','S. Faye','Mbemba','Tamari','Diaz','Diawara','Torrente','Diomande','Onana','Paredes','Mané','Ibrahimović','Orbán'];
const objs = src.match(/\{id:"[a-z0-9]+"[\s\S]*?squad:"[^"]*"\}/g) || [];
const rows = [];
for (const o of objs) {
  const cl = o.match(/club:"([^"]+)"/), sq = o.match(/squad:"([^"]*)"/);
  if (!cl || !sq) continue;
  for (const s of sq[1].split(';')) {
    const t = s.split('|');
    if (names.includes(t[0])) rows.push(t[0] + ' @' + cl[1] + ' pos=' + t[1] + ' rating=' + t[2]);
  }
}
[...new Set(rows)].sort().forEach(r => console.log(r));
