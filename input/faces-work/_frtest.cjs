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
  // un joueur de Ligue 2 typique avec article fr mais pas de photo en
  const u = 'https://fr.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail&pithumbsize=240&redirects=1&format=json&titles=' + encodeURIComponent('Thibault De Smet');
  const r = await get(u);
  console.log('fr pageimages HTTP', r.code);
  if (r.code === 200) {
    const j = JSON.parse(r.body);
    console.log(JSON.stringify(Object.values(j.query.pages).map(p => ({ t: p.title, th: p.thumbnail && p.thumbnail.source.slice(0, 80) }))));
  } else console.log(r.body.slice(0, 150));
})();
