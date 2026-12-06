// _tsdb_match.cjs — matche les joueurs du jeu sans visage contre l'index TSDB.
const fs = require('fs');
const p = require('path');
const D = __dirname;

const clubsJs = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/clubs.js', 'utf8');
const players = new Map(); // name -> lg
for (const o of clubsJs.match(/\{id:"[a-z0-9]+"[\s\S]*?squad:"[^"]*"\}/g) || []) {
  const idm = o.match(/id:"([a-z0-9]+)"/), lgm = o.match(/lg:"([A-Z2]+)"/), sqm = o.match(/squad:"([^"]*)"/);
  if (!idm || !sqm) continue;
  const L1 = ['psg','om','asm','lyo','losc','nic','rcl','ras','tfc','sb29','hac','aja','sco','fcl','pfc','srfc','tro','lem'];
  const lg = idm[1] === 'ico' ? 'IC' : L1.includes(idm[1]) ? 'L1' : (lgm ? lgm[1] : '?');
  for (const s of sqm[1].split(';')) { const t = s.split('|'); if (t[0]) players.set(t[0], lg); }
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
const faces = JSON.parse(fs.readFileSync(p.join(D, 'wiki-faces-merged.json'), 'utf8'));
const index = JSON.parse(fs.readFileSync(p.join(D, '_tsdb-index.json'), 'utf8'));
const normK = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, ' ').replace(/\s+/g, ' ').trim().replace(/ /g, '');

const tsdbFile = p.join(D, 'wiki-faces-tsdb.json');
const found = fs.existsSync(tsdbFile) ? JSON.parse(fs.readFileSync(tsdbFile, 'utf8')) : {};
let ok = 0;
const byLg = {};
const miss = [];
for (const [n, lg] of players) {
  if (faces[n] || found[n]) continue;
  const title = resolved.get(n);
  const cands = [];
  if (title) cands.push(title.replace(/\s*\([^)]*\)\s*$/, '').trim());
  cands.push(n);
  let hit = null;
  for (const c of cands) {
    const k = normK(c);
    if (k && index[k]) { hit = index[k]; break; }
  }
  if (hit) { found[n] = hit; ok++; }
  else if (title) miss.push(n + '|' + lg);
  else miss.push(n + '(sans titre)|' + lg);
  byLg[lg] = byLg[lg] || { tot: 0, ok: 0 };
  byLg[lg].tot++;
  if (hit) byLg[lg].ok++;
}
fs.writeFileSync(tsdbFile, JSON.stringify(found, null, 1));
fs.writeFileSync(p.join(D, '_tsdb-match-miss.json'), JSON.stringify(miss, null, 1));
console.log('MATCH TSDB: +' + ok + ' nouveaux visages');
for (const [lg, s] of Object.entries(byLg)) console.log('  ' + lg + ': +' + s.ok + ' / ' + s.tot + ' traites');
console.log('reste sans visage: ' + miss.length);
