// _bu-overrides.cjs — applique les titres en corrigés/resolus aux overrides.json (Bundesliga).
const fs = require('fs');
const p = require('path');
const D = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/input/faces-work';
const match = JSON.parse(fs.readFileSync(p.join(D, '_bu-match.json'), 'utf8'));
const ovFile = p.join(D, 'overrides.json');
const ov = JSON.parse(fs.readFileSync(ovFile, 'utf8'));

let n = 0;
for (const [name, r] of Object.entries(match)) {
  if (!r.en) continue;
  if (r.src === 'club-ambiguous') continue; // pas d'identite sure
  if (ov[name] !== r.en) {
    const old = ov[name] || '(nouveau)';
    console.log('override titre: ' + name + ': ' + old + ' => ' + r.en + ' [' + r.src + ']');
    ov[name] = r.en;
    n++;
  }
}
fs.writeFileSync(ovFile, JSON.stringify(ov, null, 1));
console.log(n + ' overrides appliques');
