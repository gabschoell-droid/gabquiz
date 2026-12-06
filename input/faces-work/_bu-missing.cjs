// Etat des joueurs Bundesliga sans photo : titre résolu ? index tsdb ? miss ?
const fs = require('fs');
const p = require('path');
const ROOT = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini';
const D = ROOT + '/input/faces-work';

const clubsJs = fs.readFileSync(ROOT + '/src/data/clubs.js', 'utf8');
const faces = JSON.parse(fs.readFileSync(D + '/wiki-faces-merged.json', 'utf8'));
const titles = JSON.parse(fs.readFileSync(D + '/wiki-titles-merged.json', 'utf8'));
const tsdbIndex = JSON.parse(fs.readFileSync(D + '/_tsdb-index.json', 'utf8'));
const miss = JSON.parse(fs.readFileSync(D + '/_tsdb-match-miss.json', 'utf8'));

const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const normK = s => norm(s).replace(/ /g, '');

const out = [];
for (const o of clubsJs.match(/\{id:"[a-z0-9]+"[\s\S]*?squad:"[^"]*"\}/g) || []) {
  const lg = (o.match(/lg:"([^"]+)"/) || [])[1];
  if (lg !== 'BU') continue;
  const club = (o.match(/club:"([^"]+)"/) || [])[1];
  const sq = (o.match(/squad:"([^"]*)"/) || [])[1];
  for (const s of sq.split(';')) {
    const n = s.split('|')[0];
    if (!n || faces[n]) continue;
    const k = normK(n);
    const tsdbHit = tsdbIndex[k] ? 'TSDB:' + tsdbIndex[k] : null;
    const tsdbMiss = miss.find ? (miss.some ? miss.some(m => m.name === n) : false) : false;
    out.push({ name: n, club, title: titles[n] || null, tsdbHit, tsdbMiss });
  }
}
const withTitle = out.filter(o => o.title).length;
const withTsdb = out.filter(o => o.tsdbHit).length;
console.log('sans photo: ' + out.length + ' | avec titre: ' + withTitle + ' | sans titre: ' + (out.length - withTitle) + ' | match tsdb dispo: ' + withTsdb);
out.forEach(o => {
  console.log((o.title ? 'T' : '-') + (o.tsdbHit ? 'S' : '-') + ' ' + o.name + ' @' + o.club + (o.title ? ' => ' + o.title : '') + (o.tsdbHit ? ' => ' + o.tsdbHit : ''));
});
