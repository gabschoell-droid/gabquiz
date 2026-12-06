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
  const t0 = Date.now();
  const u = 'https://www.wikidata.org/w/api.php?action=query&list=search&srsearch=' + encodeURIComponent('Burstow footballer') + '&srnamespace=0&srlimit=6&format=json';
  const r = await get(u);
  console.log('wikidata search HTTP', r.code, 'en', Date.now() - t0, 'ms');
  if (r.code === 200) {
    const j = JSON.parse(r.body);
    console.log((j.query.search || []).map(s => s.title + ' | ' + (s.snippet || '').replace(/<[^>]+>/g, '').slice(0, 60)));
  } else console.log(r.body.slice(0, 150));
})();
