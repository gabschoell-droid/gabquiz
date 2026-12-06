const fs = require('fs');
const D = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/input/faces-work';
const j = JSON.parse(fs.readFileSync(D + '/titles-union.json', 'utf8'));
const amb = j.filter(x => x.status === 'ambiguous');
const nm = j.filter(x => x.status === 'nomatch');
console.log('=== AMBIGUS (echantillon 15) ===');
for (const x of amb.slice(0, 15)) console.log(x.name + ' :: ' + x.cands.join(' | '));
console.log('\n=== NOMATCH (echantillon 40) ===');
console.log(nm.slice(0, 40).map(x => x.name).join(', '));
