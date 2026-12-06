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
  const titles = ['Xavi Hernández','Zico','Hemir','Hemir (footballer)','Luis Hemir','Lino Souza','Justin Kluivert','Hakan Çalhanoğlu','Lewis Miley','Jacob Greaves','Nico Elvedi','John Egan (footballer)','John Egan','Lewie Coyle','Issa Diop','Martin Baturina','Wladimiro Falcone','Kamaldeen Sulemana','Diego Mascardi','Yegor Yarmolyuk'];
  const url = 'https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail&pithumbsize=240&redirects=1&format=json&titles=' + encodeURIComponent(titles.join('|'));
  const r = await get(url);
  const j = JSON.parse(r.body);
  console.log('redirects:', (j.query.redirects || []).map(x => x.from + '->' + x.to).join(', '));
  for (const p of Object.values(j.query.pages)) {
    console.log((p.missing ? 'MANQUANT' : (p.thumbnail ? 'PHOTO' : 'existe  ')) + ' | ' + p.title);
  }
})();
