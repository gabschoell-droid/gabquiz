// Scan : joueurs rating>=75 dont le titre ne contient pas tous les tokens du nom.
const fs = require('fs');
const D = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/input/faces-work';
const clubsJs = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/clubs.js', 'utf8');
const titles = JSON.parse(fs.readFileSync(D + '/wiki-titles-merged.json', 'utf8'));
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ');
const suspects = [];
const seen = new Set();
for (const o of clubsJs.match(/\{id:"[a-z0-9]+"[\s\S]*?squad:"[^"]*"\}/g) || []) {
  const sqm = o.match(/squad:"([^"]*)"/);
  if (!sqm) continue;
  for (const s of sqm[1].split(';')) {
    const t = s.split('|');
    const name = t[0], rating = parseInt(t[t.length - 1], 10);
    if (!name || rating < 75 || seen.has(name)) continue;
    seen.add(name);
    const ti = titles[name];
    if (!ti) { suspects.push(name + ' [' + rating + '] => SANS TITRE'); continue; }
    const toks = norm(name).split(/\s+/).filter(x => x.length > 1);
    const nt = norm(ti);
    if (!toks.every(tk => nt.includes(tk))) suspects.push(name + ' [' + rating + '] => ' + ti);
  }
}
console.log('suspects: ' + suspects.length);
suspects.forEach(s => console.log(s));
