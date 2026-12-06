const fs = require('fs');
const D = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/input/faces-work';
const raw = new Map(JSON.parse(fs.readFileSync(D + '/_wikidata-raw.json', 'utf8')));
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
for (const cid of ['stc', 'bol2', 'hul', 'bol', 'cel', 'psg', 'dep']) {
  const cands = raw.get(cid) || [];
  const missing = (gameClubs.get(cid) || []).filter(n => !resolved.has(n));
  console.log('\n=== ' + cid + ': ' + cands.length + ' candidats, ' + missing.length + ' manquants');
  console.log('candidats: ' + cands.slice(0, 12).map(c => c.label).join(', '));
  console.log('manquants: ' + missing.join(', '));
  // test matching sur les manquants
  for (const gname of missing.slice(0, 6)) {
    const toks = gname.split(/[\s'\u2019-]+/).map(t => norm(t)).filter(t => t.length > 1);
    const hits = cands.filter(c => toks.every(t => norm(c.label).includes(t) || norm(c.title).includes(t)));
    console.log('  ' + gname + ' -> ' + (hits.length ? hits.map(h => h.label + '=>' + h.title).join(' | ') : 'RIEN'));
  }
}
