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
  for (const q of ['Matteo Politano', 'Amir Rrahmani', 'Giorgio Scalvini', 'Lazar Samardzic']) {
    const r = await get('https://www.thesportsdb.com/api/v1/json/123/searchplayers.php?p=' + encodeURIComponent(q));
    console.log(q + ' => HTTP ' + r.code + ' : ' + r.body.slice(0, 220).replace(/\s+/g, ' '));
    await new Promise(rr => setTimeout(rr, 1500));
  }
})();
