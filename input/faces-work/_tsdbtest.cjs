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
  for (const [name, id] of [['Falcone', ''], ['Wladimiro Falcone', ''], ['Mascardi', ''], ['Diego Mascardi', '']]) {
    const r = await get('https://www.thesportsdb.com/api/v1/json/123/searchplayers.php?p=' + encodeURIComponent(name));
    console.log('Q=' + name + ' HTTP ' + r.code + ' : ' + r.body.slice(0, 400).replace(/\s+/g, ' '));
    console.log('---');
  }
})();
