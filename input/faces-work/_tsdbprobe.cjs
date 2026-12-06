const https = require('https');
function t(q) {
  return new Promise(res => {
    const u = 'https://www.thesportsdb.com/api/v1/json/123/searchplayers.php?p=' + encodeURIComponent(q);
    https.get(u, { headers: { 'User-Agent': 'Mozilla/5.0' } }, r => {
      let b = '';
      r.on('data', c => b += c);
      r.on('end', () => {
        const j = JSON.parse(b);
        const arr = (j.player && Array.isArray(j.player)) ? j.player : (j.player ? [j.player] : []);
        console.log('q=' + q + ' HTTP ' + r.statusCode + ' n=' + arr.length);
        arr.slice(0, 8).forEach(x => console.log('  ', x.strPlayer, '|', x.strTeam, '| cutout:', (x.strCutout || '').slice(0, 70)));
        res();
      });
    });
  });
}
(async () => {
  await t('Robin Koch');
  await new Promise(r => setTimeout(r, 1500));
  await t('Robin');
  await new Promise(r => setTimeout(r, 1500));
  await t('Bredow');
  await new Promise(r => setTimeout(r, 1500));
  await t('Kleindienst');
})();
