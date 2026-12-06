const https = require('https');
function get(url, host) {
  return new Promise((res, rej) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 'Accept': '*/*' } }, r => {
      let b = '';
      r.on('data', c => b += c);
      r.on('end', () => res({ code: r.statusCode, body: b, headers: r.headers }));
    }).on('error', rej);
  });
}
(async () => {
  // test recherche Sofascore
  const r = await get('https://www.sofascore.com/api/v1/search/player?q=' + encodeURIComponent('Wladimiro Falcone'));
  console.log('HTTP', r.code);
  if (r.code === 200) {
    const j = JSON.parse(r.body);
    const pls = (j.results || []).slice(0, 5);
    for (const p of pls) {
      console.log(p.entity && p.entity.name + ' | id=' + p.entity.id + ' | slug=' + (p.entity.slug || '') + ' | sport=' + p.entity.sport);
    }
  } else console.log(r.body.slice(0, 200));
})();
