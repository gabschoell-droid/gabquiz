const https = require('https');
function get(url) {
  return new Promise((res, rej) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, r => {
      let b = '';
      r.on('data', c => b += c);
      r.on('end', () => res({ code: r.statusCode, body: b }));
    }).on('error', rej);
  });
}
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
(async () => {
  const queries = ['Harrison Armstrong', 'Thierno Barry', 'Antonin Kinsky', 'Leo Hjelde', 'Lino Souza', 'Hemir Sunderland', 'Elia Caprile', 'Enrico Delprato', 'Rafael Obrador', 'Vasilije Adzic'];
  for (const q of queries) {
    const r = await get('https://www.thesportsdb.com/api/v1/json/123/searchplayers.php?p=' + encodeURIComponent(q));
    if (r.code !== 200) { console.log(q + ' => HTTP ' + r.code); continue; }
    const j = JSON.parse(r.body);
    const list = (j.player && Array.isArray(j.player) ? j.player : []) || (j.player ? [j.player] : []);
    const best = list.filter(x => norm(x.strPlayer) === norm(q.split(' ')[0] + ' ' + (q.split(' ').slice(1).join(' '))) || (q === 'Hemir Sunderland' && /hemir/i.test(x.strPlayer))).slice(0, 2);
    const shown = (best.length ? best : list.slice(0, 2));
    console.log(q + ' => ' + shown.map(x => x.strPlayer + ' @' + x.strTeam + ' cutout=' + (x.strCutout ? 'OUI' : 'non')).join(' | '));
    await new Promise(rr => setTimeout(rr, 1800));
  }
})();
