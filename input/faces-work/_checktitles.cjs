const fs = require('fs');
const D = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/input/faces-work';
const titles = JSON.parse(fs.readFileSync(D + '/wiki-titles-merged.json', 'utf8'));
const thumbs = new Map(JSON.parse(fs.readFileSync(D + '/_thumbs.json', 'utf8')));
for (const n of ['Bellingham', 'De Paul', 'Lamine', 'Yamal', 'Kane', 'Vinícius', 'Rodri']) {
  const t = titles[n];
  console.log(n + ' -> titre=' + JSON.stringify(t) + ' thumb=' + (t && thumbs.get(t) ? 'OUI' : 'NON'));
}
// stats: titres sans thumb — combien ont l'air d'un probleme de casse ?
const noThumb = Object.entries(titles).filter(([n, t]) => !thumbs.get(t));
console.log('noms avec titre mais sans vignette: ' + noThumb.length);
console.log('echantillon: ' + noThumb.slice(0, 25).map(([n, t]) => n + '=>' + t).join(' | '));
