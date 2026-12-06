const https = require('https');
function get(url) {
  return new Promise((res, rej) => {
    https.get(url, { headers: { 'User-Agent': 'album-panini-faces/1.0 (local research script; personal project)' } }, r => {
      let b = '';
      r.on('data', c => b += c);
      r.on('end', () => res({ code: r.statusCode, body: b }));
    }).on('error', rej);
  });
}
(async () => {
  const t0 = Date.now();
  const r = await get('https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=' + encodeURIComponent('Biereth footballer') + '&srnamespace=0&srlimit=5&format=json');
  console.log('HTTP', r.code, 'en', Date.now() - t0, 'ms');
  if (r.code === 200) {
    const j = JSON.parse(r.body);
    console.log((j.query.search || []).map(s => s.title));
  } else {
    console.log(r.body.slice(0, 200));
  }
})();
