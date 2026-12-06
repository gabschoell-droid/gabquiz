const https = require('https');
function sparql(query) {
  return new Promise((res, rej) => {
    const body = 'query=' + encodeURIComponent(query);
    const req = https.request({
      hostname: 'query.wikidata.org', path: '/sparql?format=json', method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Accept': 'application/sparql-results+json', 'User-Agent': 'album-panini-faces/1.0 (personal local research script)' }
    }, r => {
      if (r.statusCode !== 200) { r.resume(); return rej(new Error('HTTP ' + r.statusCode)); }
      let b = '';
      r.on('data', c => b += c);
      r.on('end', () => { try { res(JSON.parse(b)); } catch (e) { rej(e); } });
    });
    req.on('error', rej);
    req.end(body);
  });
}
(async () => {
  const q = 'PREFIX schema: <http://schema.org/>\n'
    + 'PREFIX wdt: <http://www.wikidata.org/prop/direct/>\n'
    + 'PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>\n'
    + 'SELECT ?item ?teamLabel WHERE {\n'
    + '  <https://en.wikipedia.org/wiki/Yoane_Wissa> schema:about ?item .\n'
    + '  ?item wdt:P54 ?team .\n'
    + '  ?team rdfs:label ?teamLabel FILTER(LANG(?teamLabel)="en")\n'
    + '} LIMIT 15';
  const j = await sparql(q);
  console.log('lignes: ' + j.results.bindings.length);
  j.results.bindings.forEach(b => console.log(b.teamLabel.value));
})();
