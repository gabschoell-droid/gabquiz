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
  const titles = ['RC Deportivo de La Coruña', 'Deportivo La Coruña', 'Real Club Deportivo de La Coruña', 'Deportivo de La Coruña'];
  for (const t of titles) {
    const uri = 'https://en.wikipedia.org/wiki/' + encodeURIComponent(t.replace(/ /g, '_'));
    const j = await sparql(P + 'SELECT ?lbl WHERE { <' + uri + '> schema:about ?club . ?club rdfs:label ?lbl FILTER(LANG(?lbl)="en") } LIMIT 1');
    console.log('ART "' + t + '" => ' + ((j.results.bindings || []).map(b => b.lbl.value).join('') || 'rien'));
  }
  // sinon: clubs dont le label ES est "Deportivo de La Coruña" avec sitelink en
  const j = await sparql(P + 'SELECT ?art ?lbl WHERE { ?club rdfs:label|skos:altLabel "Deportivo de La Coru\u00f1a"@es . ?clubArt schema:about ?club ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ?art . ?club rdfs:label ?lbl FILTER(LANG(?lbl)="en") } LIMIT 5');
  console.log('--- par label ES ---');
  for (const b of (j.results.bindings || [])) console.log('ART: ' + b.art.value + ' LABEL: ' + b.lbl.value);
})();
