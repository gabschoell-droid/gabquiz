const https = require('https');
function get(url, host) {
  return new Promise((res, rej) => {
    const h = host === 'sofa' ? { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 'Accept': '*/*' } : { 'User-Agent': 'Mozilla/5.0' };
    https.get(url, { headers: h }, r => {
      let b = '';
      r.on('data', c => b += c);
      r.on('end', () => res({ code: r.statusCode, body: b }));
    }).on('error', rej);
  });
}
(async () => {
  // test api.sofascore.app
  const r = await get('https://api.sofascore.app/api/v1/search/player?q=' + encodeURIComponent('Elia Caprile'), 'sofa');
  console.log('sofascore app HTTP', r.code, ':', r.body.slice(0, 300).replace(/\s+/g, ' '));
})();
