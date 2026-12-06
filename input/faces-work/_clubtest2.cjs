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
const P = 'PREFIX schema: <http://schema.org/>\nPREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>\n';
(async () => {
  const cands = {
    tsg: ['TSG Hoffenheim', 'TSG 1899 Hoffenheim'],
    psg: ['Paris Saint-Germain F.C.', 'Paris Saint-Germain FC', 'Paris Saint-Germain Football Club'],
    losc: ['LOSC Lille', 'Lille OSC', 'LOSC Lille Métropole'],
    srfc: ['Stade Rennais F.C.', 'Stade Rennais Football Club', 'Stade Rennais'],
    tro: ['ESTAC Troyes', 'Troyes AC', 'ESTAC'],
    cel: ['Celta de Vigo', 'RC Celta de Vigo', 'Celta Vigo'],
    koe: ['1. FC Köln'],
    bmg: ['Borussia Mönchengladbach'],
    dep: ['Deportivo de La Coruña'],
    mal: ['Málaga CF'],
    ala: ['Deportivo Alavés'],
    atm: ['Atlético Madrid']
  };
  for (const [cid, titles] of Object.entries(cands)) {
    for (const t of titles) {
      const uri = 'https://en.wikipedia.org/wiki/' + encodeURIComponent(t.replace(/ /g, '_'));
      const j = await sparql(P + 'SELECT ?label WHERE { <' + uri + '> schema:about ?club . ?club rdfs:label ?label FILTER(LANG(?label)="en") } LIMIT 1');
      const got = (j.results.bindings || []).map(b => b.label.value).join('');
      console.log(cid + ' | ' + t + ' => ' + (got || 'rien'));
    }
  }
})();
