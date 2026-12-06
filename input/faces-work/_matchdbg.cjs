const fs = require('fs');
const D = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/input/faces-work';
const raw = new Map(JSON.parse(fs.readFileSync(D + '/_wikidata-raw.json', 'utf8')));
console.log('clubs au total:', raw.size);
for (const cid of ['lee', 'sun', 'sun2', 'wat', 'bol2', 'mza']) {
  const c = raw.get(cid);
  console.log(cid + ': ' + (c ? c.length + ' candidats, ex: ' + c.slice(0, 3).map(x => x.label).join(', ') : 'AUCUN'));
}
// noms manquants par club
const clubsJs = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/clubs.js', 'utf8');
const gameClubs = new Map();
for (const o of clubsJs.match(/\{id:"[a-z0-9]+"[\s\S]*?squad:"[^"]*"\}/g) || []) {
  const idm = o.match(/id:"([a-z0-9]+)"/), sqm = o.match(/squad:"([^"]*)"/);
  if (!idm || !sqm || idm[1] === 'ico') continue;
  gameClubs.set(idm[1], sqm[1].split(';').filter(x => x.split('|')[0]).map(x => x.split('|')[0]));
}
const resolved = new Map();
for (const f of fs.readdirSync(D)) {
  if (f.startsWith('titles-') && f.endsWith('.json')) {
    for (const x of JSON.parse(fs.readFileSync(D + '/' + f, 'utf8'))) {
      if (x.title && x.status !== 'error') resolved.set(x.name, x.title);
    }
  }
}
const wd = JSON.parse(fs.readFileSync(D + '/titles-wikidata.json', 'utf8'));
for (const x of wd) if (x.title) resolved.set(x.name, x.title);
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
// exemple: Sunderland
const sun = gameClubs.get('sun');
console.log('\nSunderland: ' + sun.map(n => n + (resolved.has(n) ? '[ok]' : '[MANQUANT]')).join(', '));
const cands = raw.get('sun') || [];
console.log('candidats Sunderland (' + cands.length + '): ' + cands.slice(0, 15).map(c => c.label).join(', '));
// test manuel de matching sur 3 noms manquants
for (const gname of sun.filter(n => !resolved.has(n)).slice(0, 8)) {
  const toks = gname.split(/[\s'\u2019-]+/).map(t => norm(t)).filter(t => t.length > 1);
  const hits = cands.filter(c => toks.every(t => norm(c.label).includes(t) || norm(c.title).includes(t)));
  console.log(gname + ' -> tokens=' + JSON.stringify(toks) + ' hits=' + hits.map(h => h.label + '=>' + h.title).join(' | '));
}
