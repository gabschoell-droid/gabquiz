const https = require('https');
function get(url) {
  return new Promise((res, rej) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, r => {
      let b = '';
      r.on('data', c => b += c);
      r.on('end', () => res({ code: r.statusCode, body: b }));
    }).on('error', rej);
  });
}
(async () => {
  const r = await get('https://fantasy.premierleague.com/api/bootstrap-static/');
  const j = JSON.parse(r.body);
  for (const el of j.elements) {
    const full = (el.first_name + ' ' + el.second_name + ' ' + el.web_name).toLowerCase();
    if (/souza|hemir|hjelde/.test(full.normalize('NFD').replace(/[\u0300-\u036f]/g, ''))) {
      console.log(el.first_name + ' ' + el.second_name + ' | web=' + el.web_name + ' | code=' + el.code);
    }
  }
  // test format d'URL photo
  const u = 'https://resources.premierleague.com/premierleague/photos/players/110x110/p609873.png';
  const t = await get(u);
  console.log('photo URL test HTTP ' + t.code + ' taille: ' + t.body.length);
})();
