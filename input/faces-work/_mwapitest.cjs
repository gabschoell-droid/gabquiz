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
      r.on('end', () => res({ code: r.statusCode, body: b }));
    });
    req.on('error', rej);
    req.end(body);
  });
}
const P = 'PREFIX wikibase: <http://wikiba.se/ontology#>\nPREFIX bd: <http://www.bigdata.com/rdf#>\nPREFIX mwapi: <https://www.mediawiki.org/ontology#API/>\n';
(async () => {
  const q = P + 'SELECT ?q ?title WHERE {\n'
    + '  VALUES ?q { "Burstow Stoke City footballer" }\n'
    + '  SERVICE wikibase:mwapi {\n'
    + '    bd:serviceParam wikibase:api "MWAPI" ; wikibase:endpoint "en.wikipedia.org" ; mwapi:srsearch ?q ; mwapi:srlimit "6" .\n'
    + '    ?title wikibase:apiOutputPath "query/search/search[title]"\n'
    + '  }\n'
    + '}';
  const r = await sparql(q);
  console.log('HTTP', r.code);
  console.log(r.body.slice(0, 1200));
})();
