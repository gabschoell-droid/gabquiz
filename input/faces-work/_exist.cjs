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
  const titles = ['Adrian Bernabé','Finn Dahmen','Johan Vásquez','El Bilal Touré','Filippo Mané','Gideon Mensah','Bryan Lasme','Isak Jensen','Souleymane Faye','Emmanuel Mbemba','Junior Diaz','Keke Topp','Ahmed Touba','Yannik Keitel','Arijon Ibrahimović','Mamadou Diop (Mauritanian footballer)'];
  const url = 'https://en.wikipedia.org/w/api.php?action=query&redirects=1&format=json&titles=' + encodeURIComponent(titles.join('|'));
  const r = await get(url);
  const j = JSON.parse(r.body);
  console.log('redirects:', (j.query.redirects || []).map(x => x.from + '->' + x.to).join(', '));
  for (const p of Object.values(j.query.pages)) {
    console.log((p.missing ? 'MANQUANT' : 'existe  ') + ' | ' + p.title);
  }
})();
