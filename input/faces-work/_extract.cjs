const fs = require('fs');
const t = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/clubs.js', 'utf8');
// squads: name|pos|rating;...
const squads = t.match(/squad:"[^"]*"/g) || [];
let players = [];
const re = /squad:"([^"]*)"/;
for (const s of squads) {
  const m = s.match(re);
  if (!m) continue;
  for (const p of m[1].split(';')) {
    const parts = p.split('|');
    if (parts[0]) players.push(parts[0]);
  }
}
console.log('total player entries: ' + players.length);
const uniq = [...new Set(players)];
console.log('unique names: ' + uniq.length);

// leagues structure
const idMatches = t.match(/\{id:"[a-z0-9]+"[^}]*lg:"[A-Z2]+"[^}]*\}/g) || [];
const sample = idMatches.slice(0, 3).map(x => x.slice(0, 120));
console.log('club objects found: ' + idMatches.length);
sample.forEach(s => console.log(s));

// union resolved titles from faces-work
const d = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/input/faces-work';
const resolved = new Map();
for (const f of fs.readdirSync(d)) {
  if (f.startsWith('titles-') && f.endsWith('.json')) {
    for (const x of JSON.parse(fs.readFileSync(d + '/' + f, 'utf8'))) {
      if (x.title) resolved.set(x.name, x.title);
    }
  }
}
const ov = JSON.parse(fs.readFileSync(d + '/overrides.json', 'utf8'));
for (const [k, v] of Object.entries(ov)) resolved.set(k, v);
console.log('resolved titles available: ' + resolved.size);
let missing = uniq.filter(n => !resolved.has(n));
console.log('unique names still missing a title: ' + missing.length);
fs.writeFileSync(d + '/_missing-now.json', JSON.stringify(missing, null, 1));
