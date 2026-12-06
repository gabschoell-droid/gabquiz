// _bu-ovfix.cjs — reconstruit overrides.json d'avant la passe abusive, puis n'applique
// que les corrections de titres PROUVEES par le club (club/fuzzy/dewiki-club/cat-club/lastresort).
const fs = require('fs');
const p = require('path');
const D = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/input/faces-work';

const merged = JSON.parse(fs.readFileSync(p.join(D, 'wiki-titles-merged.json'), 'utf8')); // etat d'hier (overrides appliques)
const cur = JSON.parse(fs.readFileSync(p.join(D, 'overrides.json'), 'utf8')); // apres passe abusive
const match = JSON.parse(fs.readFileSync(p.join(D, '_bu-match.json'), 'utf8'));

// 1) restauration
const restored = {};
let undid = 0;
for (const [k, v] of Object.entries(cur)) {
  if (Object.prototype.hasOwnProperty.call(merged, k)) {
    restored[k] = merged[k]; // valeur d'hier
    if (merged[k] !== v) undid++;
  } else {
    undid++; // ajout -> retire
  }
}
console.log('restauration: ' + undid + ' entrees defaites, ' + Object.keys(restored).length + ' conservees');

// 2) corrections prouvees club seulement
const PROVEN = ['club', 'club-fuzzy', 'dewiki-club', 'cat-club', 'lastresort'];
let n = 0;
for (const [name, r] of Object.entries(match)) {
  if (!r.en) continue;
  if (!PROVEN.includes(r.src)) continue;
  if (restored[name] !== r.en) {
    console.log('override prouve: ' + name + ': ' + (restored[name] || '(nouveau)') + ' => ' + r.en + ' [' + r.src + '] ' + r.label);
    restored[name] = r.en;
    n++;
  }
}
fs.writeFileSync(p.join(D, 'overrides.json'), JSON.stringify(restored, null, 1));
console.log(n + ' corrections prouvees appliquees; overrides.json: ' + Object.keys(restored).length + ' entrees');
