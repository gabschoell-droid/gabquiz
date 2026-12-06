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
      r.on('end', () => { try { res(JSON.parse(b)); } catch (e) { console.log('HTTP', r.statusCode, b.slice(0, 300)); res({ results: { bindings: [] } }); } });
    });
    req.on('error', rej);
    req.end(body);
  });
}
const P = 'PREFIX schema: <http://schema.org/>\nPREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>\nPREFIX p: <http://www.wikidata.org/prop/>\nPREFIX ps: <http://www.wikidata.org/prop/statement/>\nPREFIX pq: <http://www.wikidata.org/prop/qualifier/>\nPREFIX xsd: <http://www.w3.org/2001/XMLSchema#>\n';
(async () => {
  // test des clubs "silencieux" : le sitelink existe ?
  const tests = ['TSG_Hoffenheim', 'Paris_Saint-Germain_F.C.', 'LOSC_Lille', 'Stade_Rennais_F.C.', 'ESTAC_Troyes', 'Celta_de_Vigo', 'Brighton_%26_Hove_Albion_F.C.', 'AFC_Bournemouth', 'Atl%C3%A9tico_Madrid'];
  for (const t of tests) {
    const j = await sparql(P + 'SELECT ?label WHERE { <https://en.wikipedia.org/wiki/' + t + '> schema:about ?club . ?club rdfs:label ?label FILTER(LANG(?label)="en") } LIMIT 1');
    console.log(t + ' => ' + ((j.results.bindings || []).map(b => b.label.value).join('') || 'RIEN'));
  }
})();
