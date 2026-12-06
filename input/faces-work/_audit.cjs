const fs = require('fs'), p = require('path');
const d = __dirname;
let all = [];
for (let i = 0; i < 5; i++) {
  const t = fs.readFileSync(p.join(d, 'players-' + i + '.part'), 'utf8').trim();
  const arr = JSON.parse('[' + t + ']');
  console.log('players-' + i + ': ' + arr.length);
  all = all.concat(arr);
}
console.log('TOTAL part players: ' + all.length);
const bycid = {};
for (const x of all) bycid[x.cid] = (bycid[x.cid] || 0) + 1;
console.log(JSON.stringify(bycid));

// Union of all resolved names from titles files
const resolved = new Map(); // name -> title
const pending = { ok: new Set(), check: new Set(), nomatch: new Set(), error: new Set() };
const files = fs.readdirSync(d).filter(f => f.startsWith('titles-') && f.endsWith('.json'));
for (const f of files) {
  const j = JSON.parse(fs.readFileSync(p.join(d, f), 'utf8'));
  for (const x of j) {
    const st = x.status === 'nomatchatch' ? 'nomatch' : x.status;
    if (x.title) resolved.set(x.name, x.title);
    if (pending[st]) pending[st].add(x.name);
  }
}
console.log('resolved titles (unique names with title): ' + resolved.size);
console.log('status sets: ok=' + pending.ok.size + ' check=' + pending.check.size + ' nomatch=' + pending.nomatch.size + ' error=' + pending.error.size);
const allNames = new Set(all.map(x => x.name));
let missing = [];
for (const n of allNames) if (!resolved.has(n)) missing.push(n);
console.log('players without a title: ' + missing.length);
fs.writeFileSync(p.join(d, '_missing.json'), JSON.stringify(missing.sort(), null, 1));
fs.writeFileSync(p.join(d, '_all-names.json'), JSON.stringify([...allNames]));
