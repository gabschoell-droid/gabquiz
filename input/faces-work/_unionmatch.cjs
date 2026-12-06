// Matching v2 de l'union : sous-chaîne sur label/titre normalises (comme l'ancienne logique).
const fs = require('fs');
const p = require('path');
const D = __dirname;

const clubsJs = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/clubs.js', 'utf8');
const players = new Map(); // name -> club
for (const o of clubsJs.match(/\{id:"[a-z0-9]+"[\s\S]*?squad:"[^"]*"\}/g) || []) {
  const clm = o.match(/club:"([^"]+)"/), sqm = o.match(/squad:"([^"]*)"/);
  if (!clm || !sqm) continue;
  for (const s of sqm[1].split(';')) {
    const n0 = s.split('|')[0];
    if (n0 && !players.has(n0)) players.set(n0, clm[1]);
  }
}
const resolved = new Map();
for (const f of fs.readdirSync(D)) {
  if (f.startsWith('titles-') && f.endsWith('.json')) {
    for (const x of JSON.parse(fs.readFileSync(p.join(D, f), 'utf8'))) {
      if (x.title && x.status !== 'error') resolved.set(x.name, x.title);
    }
  }
}
for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync(p.join(D, 'overrides.json'), 'utf8')))) resolved.set(k, v);
const cands = JSON.parse(fs.readFileSync(p.join(D, '_union.json'), 'utf8')).map(c => ({
  lbl: c.label, title: c.title, start: c.start || '',
  nl: c.label.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, ''),
  nt: c.title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '')
}));
console.log('candidats: ' + cands.length);
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');

const todo = [...players.keys()].filter(n => !resolved.has(n));
console.log('a resoudre: ' + todo.length);
const out = [];
let ok = 0, amb = 0, none = 0;
for (const gname of todo) {
  const toks = gname.split(/[\s'\u2019-]+/).map(t => norm(t)).filter(t => t.length > 1);
  if (!toks.length) continue;
  const hits = cands.filter(c => toks.every(t => c.nl.includes(t) || c.nt.includes(t)));
  if (hits.length === 0) { none++; out.push({ name: gname, status: 'nomatch' }); continue; }
  if (hits.length === 1) { out.push({ name: gname, title: hits[0].title, status: 'ok', src: 'wd-union' }); resolved.set(gname, hits[0].title); ok++; continue; }
  hits.sort((a, b) => b.start.localeCompare(a.start));
  const exact = hits.filter(h => h.nl === norm(gname) || h.nl === toks.join(''));
  const tied = hits.filter(h => h.start === hits[0].start);
  if (exact.length === 1) { out.push({ name: gname, title: exact[0].title, status: 'ok', src: 'wd-union' }); resolved.set(gname, exact[0].title); ok++; }
  else if (tied.length === 1 && hits[0].start) { out.push({ name: gname, title: hits[0].title, status: 'ok', src: 'wd-union' }); resolved.set(gname, hits[0].title); ok++; }
  else { amb++; out.push({ name: gname, status: 'ambiguous', cands: hits.slice(0, 5).map(h => h.lbl + ' (' + h.start.slice(0, 10) + ') -> ' + h.title) }); }
}
fs.writeFileSync(p.join(D, 'titles-union.json'), JSON.stringify(out, null, 1));
console.log('UNION MATCH v2: ok=' + ok + ' ambigus=' + amb + ' nomatch=' + none);
