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
  const titles = ['Adrian Bernabé','Finn Dahmen','Johan Vásquez','El Bilal Touré','Filippo Mane','Gideon Mensah','Bryan Lasme','Isak Jensen','Souleymane Faye','Emmanuel Mbemba','Junior Diaz','Raúl Torrente','Keke Topp','Ahmed Touba','Yannik Keitel','Arijon Ibrahimović','Mamadou Diop (Mauritanian footballer)'];
  const url = 'https://en.wikipedia.org/w/api.php?action=query&prop=pageimages%7Cextracts&piprop=thumbnail&pithumbsize=240&exintro=1&explaintext=1&exchars=80&redirects=1&format=json&titles=' + encodeURIComponent(titles.join('|'));
  const r = await get(url);
  const j = JSON.parse(r.body);
  for (const p of Object.values(j.query.pages)) {
    console.log((p.thumbnail ? 'PHOTO ' : 'sans  ') + ' | ' + p.title + ' | ' + (p.extract || '').slice(0, 70).replace(/\n/g, ' '));
  }
})();
