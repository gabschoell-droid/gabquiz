const https = require('https');
function get(url) {
  return new Promise((res, rej) => {
    https.get(url, { headers: { 'User-Agent': 'album-panini-faces/1.0 (personal local research script)' } }, r => {
      let b = '';
      r.on('data', c => b += c);
      r.on('end', () => res({ code: r.statusCode, body: b }));
    }).on('error', rej);
  });
}
(async () => {
  const t0 = Date.now();
  const u = 'https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=' + encodeURIComponent('"Keke Topp"') + '&srnamespace=6&srlimit=10&format=json';
  const r = await get(u);
  console.log('HTTP', r.code, 'en', Date.now() - t0, 'ms');
  console.log(r.body.slice(0, 500));
})();
