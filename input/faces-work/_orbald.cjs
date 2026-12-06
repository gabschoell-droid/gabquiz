const https = require('https');
function sparql(query) {
  return new Promise((res, rej) => {
    const body = 'query=' + encodeURIComponent(query);
    const req = https.request({
      hostname: 'query.wikidata.org', path: '/sparql?format=json', method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Accept': 'application/sparql-results+json', 'User-Agent': 'album-panini-faces/1.0 (personal local research script)' }
    }, r => {
      if (r.statusCode !== 200) { r.resume(); return rej(new Error('SPARQL HTTP ' + r.statusCode)); }
      let b = '';
      r.on('data', c => b += c);
      r.on('end', () => { try { res(JSON.parse(b)); } catch (e) { rej(e); } });
    });
    req.on('error', rej);
    req.end(body);
  });
}
(async () => {
  // 1) P18 de Willi Orban
  let q = 'PREFIX schema: <http://schema.org/>\nPREFIX wdt: <http://www.wikidata.org/prop/direct/>\n'
    + 'SELECT ?img WHERE { <https://en.wikipedia.org/wiki/Willi_Orb%C3%A1n> schema:about ?item . ?item wdt:P18 ?img }';
  let j = await sparql(q);
  console.log('P18 Willi Orban: ' + j.results.bindings.map(b => b.img.value).join(', '));
  // 2) joueurs Baldé du Stade Brestois 29
  q = 'PREFIX schema: <http://schema.org/>\nPREFIX p: <http://www.wikidata.org/prop/>\nPREFIX ps: <http://www.wikidata.org/prop/statement/>\nPREFIX pq: <http://www.wikidata.org/prop/qualifier/>\nPREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>\nPREFIX xsd: <http://www.w3.org/2001/XMLSchema#>\n'
    + 'SELECT ?name ?title ?start WHERE { '
    + '<https://en.wikipedia.org/wiki/Stade_Brestois_29> schema:about ?club . '
    + '?player p:P54 ?st . ?st ps:P54 ?club . '
    + 'OPTIONAL { ?st pq:P580 ?start } '
    + '?player rdfs:label ?name FILTER(LANG(?name)="en") '
    + 'OPTIONAL { ?art schema:about ?player ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ?title . } '
    + 'FILTER(CONTAINS(LCASE(?name), "bald")) } ORDER BY DESC(?start) LIMIT 10';
  j = await sparql(q);
  console.log('Baldes de Brest:');
  j.results.bindings.forEach(b => console.log('  ' + b.name.value + ' | ' + (b.title ? b.title.value : 'pas d\'article en') + ' | start=' + (b.start ? b.start.value.slice(0, 10) : '?')));
})();
