const fs = require('fs');
const D = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/input/faces-work';
const cands = JSON.parse(fs.readFileSync(D + '/_union.json', 'utf8'));
console.log('candidats: ' + cands.length);
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
// chercher des noms de test
for (const probe of ['urstow', 'almacia', 'ohansson', 'stigard', 'ilmot', 'mallbone', 'ezgel']) {
  const hits = cands.filter(c => norm(c.label).includes(norm(probe)) || norm(c.title).includes(norm(probe)));
  console.log(probe + ': ' + hits.map(h => h.label + ' -> ' + h.title).join(' | '));
}
// test du code d'index exact du script
const byTok = new Map();
for (let ci = 0; ci < cands.length; ci++) {
  const c = cands[ci];
  const words = new Set([...norm(c.label).match(/[a-z0-9]{2,}/g) || [], ...norm(c.title).match(/[a-z0-9]{2,}/g) || []]);
  for (const w of words) {
    if (!byTok.has(w)) byTok.set(w, new Set());
    byTok.get(w).add(ci);
  }
}
console.log('tokens indexes: ' + byTok.size);
console.log('byTok burstow: ' + (byTok.get('burstow') ? [...byTok.get('burstow')].map(ci => cands[ci].label).join(', ') : 'ABSENT'));
