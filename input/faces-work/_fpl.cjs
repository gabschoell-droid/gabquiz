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
  if (r.code !== 200) { console.log('HTTP', r.code); return; }
  const j = JSON.parse(r.body);
  console.log('joueurs FPL: ' + j.elements.length);
  const wanted = ['Lino Souza', 'Harrison Armstrong', 'Thierno Barry', 'Hemir', 'Leo Hjelde', 'Antonín Kinský'];
  const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  for (const el of j.elements) {
    const full = el.first_name + ' ' + el.second_name;
    for (const w of wanted) {
      if (norm(full).includes(norm(w)) || norm(el.web_name) === norm(w)) {
        console.log(full + ' | web=' + el.web_name + ' | team=' + el.team + ' | code=' + el.code + ' | photo=' + el.photo);
      }
    }
  }
})();
