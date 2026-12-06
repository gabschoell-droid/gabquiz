const https = require('https');
function get(url) {
  return new Promise((res, rej) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 'Accept': '*/*' } }, r => {
      let b = '';
      r.on('data', c => b += c);
      r.on('end', () => res({ code: r.statusCode, body: b }));
    }).on('error', rej);
  });
}
(async () => {
  for (const u of [
    'https://api.sofascore.app/api/v1/search/all?q=' + encodeURIComponent('Caprile'),
    'https://api.sofascore.com/api/v1/search/player?q=' + encodeURIComponent('Caprile'),
  ]) {
    const r = await get(u);
    console.log(u.slice(8, 40) + ' => HTTP ' + r.code + ' len=' + r.body.length + ' : ' + r.body.slice(0, 200).replace(/\s+/g, ' '));
  }
})();
