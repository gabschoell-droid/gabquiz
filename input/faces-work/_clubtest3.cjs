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
      r.on('end', () => { try { res(JSON.parse(b)); } catch (e) { res({ results: { bindings: [] } }); } });
    });
    req.on('error', rej);
    req.end(body);
  });
}
const P = 'PREFIX schema: <http://schema.org/>\nPREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>\nPREFIX skos: <http://www.w3.org/2004/02/skos/core#>\nPREFIX wdt: <http://www.wikidata.org/prop/direct/>\n';
(async () => {
  const q = P + 'SELECT DISTINCT ?l ?art ?lbl WHERE {\n'
    + '  VALUES ?l { "Stade Rennais F.C."@en "Stade Rennais Football Club"@en "Stade Rennais"@en "Troyes AC"@en "ES Troyes AC"@en "ESTAC Troyes"@en "Troyes"@en "Deportivo de La Coru\u00f1a"@en "RC Deportivo de La Coru\u00f1a"@en "Deportivo de la Coru\u00f1a"@en "Deportivo La Coru\u00f1a"@en }\n'
    + '  ?club rdfs:label|skos:altLabel ?l .\n'
    + '  ?clubArt schema:about ?club ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ?art .\n'
    + '  ?club rdfs:label ?lbl FILTER(LANG(?lbl)="en")\n'
    + '  ?club wdt:P31/wdt:P279* <http://www.wikidata.org/entity/Q476028> .\n'
    + '} LIMIT 40';
  const j = await sparql(q);
  for (const b of j.results.bindings) console.log(b.l.value + '  =>  ART: ' + b.art.value + '  LABEL: ' + b.lbl.value);
})();
