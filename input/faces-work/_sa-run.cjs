// _sa-run.cjs — chaine complete Serie A : sparql -> match -> faces2 -> tsdb2 -> wdsearch.
const { execSync } = require('child_process');
const steps = ['_sa-sparql.cjs', '_sa-match.cjs', '_sa-faces2.cjs', '_sa-tsdb2.cjs', '_sa-wdsearch.cjs'];
for (const s of steps) {
  console.log('=== ' + s + ' ===');
  try { execSync('node ' + s, { stdio: 'inherit', cwd: __dirname }); }
  catch (e) { console.log('ECHEC ' + s + ' (continue)'); }
}
console.log('=== CHAINE SA TERMINEE ===');
