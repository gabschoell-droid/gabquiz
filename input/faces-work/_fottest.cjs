const https = require('https');
function get(url) {
  return new Promise((res, rej) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 'Accept': 'application/json' } }, r => {
      let b = '';
      r.on('data', c => b += c);
      r.on('end', () => res({ code: r.statusCode, body: b }));
    }).on('error', rej);
  });
}
(async () => {
  // test FotMob recherche
  const r = await get('https://www.fotmob.com/api/searchData?term=' + encodeURIComponent('Wladimiro Falcone') + '&lang=fr');
  console.log('HTTP', r.code);
  console.log(r.body.slice(0, 600));
})();
