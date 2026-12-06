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
  const u = 'https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail&pithumbsize=240&redirects=1&format=json&titles=' + encodeURIComponent('Kim Min-jae (footballer)');
  const r = await get(u);
  const j = JSON.parse(r.body);
  console.log(JSON.stringify(Object.values(j.query.pages).map(p => ({ t: p.title, th: p.thumbnail && p.thumbnail.source.slice(0, 60) }))));
})();
