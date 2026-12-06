// _pl-run.cjs — chaine complete Premier League : sparql -> match -> faces2 -> tsdb2 -> wdsearch.
const { execSync } = require('child_process');
const steps = ['_pl-sparql.cjs', '_pl-match.cjs', '_pl-faces2.cjs', '_pl-tsdb2.cjs', '_pl-wdsearch.cjs'];
for (const s of steps) {
  console.log('=== ' + s + ' ===');
  try { execSync('node ' + s, { stdio: 'inherit', cwd: __dirname }); }
  catch (e) { console.log('ECHEC ' + s + ' (continue)'); }
}
console.log('=== CHAINE PL TERMINEE ===');
