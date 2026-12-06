const https = require('https');
function sparql(query) {
  return new Promise((res, rej) => {
    const body = 'query=' + encodeURIComponent(query);
    const req = https.request({
      hostname: 'query.wikidata.org', path: '/sparql?format=json', method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Accept': 'application/sparql-results+json', 'User-Agent': 'album-panini-faces/1.0 (personal local research script)' }
    }, r => {
      let b = '';
      r.on('data', c => b += c);
      r.on('end', () => { try { res(JSON.parse(b)); } catch (e) { console.log('HTTP', r.statusCode, b.slice(0, 400)); res({ results: { bindings: [] } }); } });
    });
    req.on('error', rej);
    req.end(body);
  });
}
(async () => {
  let q = 'PREFIX schema: <http://schema.org/>\nPREFIX wdt: <http://www.wikidata.org/prop/direct/>\n'
    + 'SELECT ?img WHERE { '
    + '<https://en.wikipedia.org/wiki/Khvicha_Kvaratskhelia> schema:about ?item . '
    + 'OPTIONAL { ?item wdt:P18 ?img } } LIMIT 5';
  const j = await sparql(q);
  j.results.bindings.forEach(b => console.log('name=' + (b.n ? b.n.value : '-') + ' img=' + (b.img ? b.img.value : '-')));
})();
