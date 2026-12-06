const https = require('https');
function get(url) {
  return new Promise((res, rej) => {
    https.get(url, { headers: { 'User-Agent': 'album-panini-faces/1.0 (gabriel local script)' } }, r => {
      let b = '';
      r.on('data', c => b += c);
      r.on('end', () => res(b));
    }).on('error', rej);
  });
}
(async () => {
  const t0 = Date.now();
  const j = await get('https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=' + encodeURIComponent('Mateta Crystal Palace footballer') + '&srnamespace=0&srlimit=5&format=json');
  const r = JSON.parse(j);
  console.log('elapsed ms:', Date.now() - t0);
  console.log(r.query.search.map(s => s.title));
})();
