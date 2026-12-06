const https = require('https');
function head(url, headers) {
  return new Promise((res, rej) => {
    https.get(url, { headers }, r => {
      r.resume();
      r.on('end', () => res({ code: r.statusCode, len: r.headers['content-length'] || 0, type: r.headers['content-type'] || '' }));
    }).on('error', rej);
  });
}
(async () => {
  const urls = [
    'https://resources.premierleague.com/premierleague/photos/players/110x110/p609873.png',
    'https://resources.premierleague.com/premierleague25/photos/players/110x110/p609873.png',
    'https://resources.premierleague.com/premierleague1677/photos/players/110x110/p609873.png',
  ];
  const h1 = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' };
  const h2 = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36', 'Referer': 'https://www.premierleague.com/', 'Accept': 'image/avif,image/webp,image/*' };
  for (const u of urls) {
    for (const [name, h] of [['simple', h1], ['referer', h2]]) {
      const r = await head(u, h);
      console.log(name + ' ' + r.code + ' ' + r.type + ' len=' + r.len + ' | ' + u.slice(50, 90));
    }
  }
})();
