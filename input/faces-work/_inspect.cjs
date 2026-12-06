const fs = require('fs');
const j = JSON.parse(fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/input/faces-work/titles-fast.json', 'utf8'));
const nomatch = j.filter(x => !x.title);
console.log('traités:', j.length, 'ok:', j.length - nomatch.length, 'nomatch/error:', nomatch.length);
console.log('--- échantillon nomatch ---');
console.log(nomatch.slice(0, 40).map(x => x.name + (x.err ? ' ERR:' + x.err : '')).join('\n'));
