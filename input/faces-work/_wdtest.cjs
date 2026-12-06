const https = require('https');
function sparql(query) {
  return new Promise((res, rej) => {
    const body = 'query=' + encodeURIComponent(query);
    const req = https.request({
      hostname: 'query.wikidata.org', path: '/sparql?format=json', method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Accept': 'application/sparql-results+json', 'User-Agent': 'album-panini-faces/1.0 (local research script)' }
    }, r => {
      let b = '';
      r.on('data', c => b += c);
      r.on('end', () => { try { res(JSON.parse(b)); } catch (e) { console.log('HTTP', r.statusCode, 'RAW:', b.slice(0, 300)); res({ results: { bindings: [] } }); } });
    });
    req.on('error', rej);
    req.end(body);
  });
}
const P = 'PREFIX schema: <http://schema.org/>\nPREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>\nPREFIX p: <http://www.wikidata.org/prop/>\nPREFIX ps: <http://www.wikidata.org/prop/statement/>\nPREFIX pq: <http://www.wikidata.org/prop/qualifier/>\nPREFIX xsd: <http://www.w3.org/2001/XMLSchema#>\n';
(async () => {
  let j = await sparql(P + 'SELECT ?club ?label WHERE { <https://en.wikipedia.org/wiki/Arsenal_F.C.> schema:about ?club . ?club rdfs:label ?label FILTER(LANG(?label)="en") } LIMIT 3');
  console.log('T1-URI:', (j.results.bindings || []).map(b => b.label.value));
  j = await sparql(P + 'SELECT ?name ?title WHERE { <https://en.wikipedia.org/wiki/Arsenal_F.C.> schema:about ?club . ?player p:P54 ?st . ?st ps:P54 ?club . ?player rdfs:label ?name FILTER(LANG(?name)="en") . ?art schema:about ?player ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ?title } LIMIT 8');
  console.log('T2-P54:', (j.results.bindings || []).map(b => b.name.value + ' -> ' + b.title.value));
})();
