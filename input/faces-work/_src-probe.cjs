const fs = require('fs');
const t = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/App.jsx', 'utf8');
const i = t.indexOf('"cid":"ars"');
console.log('index cid ars: ' + i);
console.log('---context---');
console.log(t.slice(Math.max(0, i - 400), i + 300));
const cids = (t.match(/"cid":"[a-z0-9]+"/g) || []).length;
console.log('cid occurrences: ' + cids);
