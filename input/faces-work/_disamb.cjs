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
  const titles = ['Johan Vásquez', 'Gideon Mensah', 'Junior Diaz', 'Souleymane Faye'];
  const url = 'https://en.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&exchars=400&redirects=1&format=json&titles=' + encodeURIComponent(titles.join('|'));
  const r = await get(url);
  const j = JSON.parse(r.body);
  for (const p of Object.values(j.query.pages)) {
    console.log('=== ' + p.title + '\n' + (p.extract || '(vide)') + '\n');
  }
})();
