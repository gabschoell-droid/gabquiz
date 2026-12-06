const https = require('https');
function probe(cat) {
  return new Promise(res => {
    const u = 'https://commons.wikimedia.org/w/api.php?action=query&list=categorymembers&cmtitle=' + encodeURIComponent(cat) + '&cmlimit=500&format=json';
    https.get(u, { headers: { 'User-Agent': 'album-panini-faces/1.0' } }, r => {
      let b = '';
      r.on('data', c => b += c);
      r.on('end', () => {
        try {
          const j = JSON.parse(b);
          const m = (j.query && j.query.categorymembers) || [];
          console.log(cat + ' => HTTP ' + r.statusCode + ' : ' + (j.error ? ('ERR ' + j.error.code + ' ' + (j.error.info || '').slice(0, 60)) : m.length + ' membres'));
        } catch (e) { console.log(cat + ' non-JSON'); }
        res();
      });
    }).on('error', e => { console.log(cat + ' ERR ' + e.message); res(); });
  });
}
(async () => {
  for (const c of ['Category:Association football chants', 'Category:Football chants', 'Category:Association football songs and chants', 'Category:Chants by club', 'Category:Association football in Catalonia', 'Category:Stadium anthems']) {
    await probe(c);
    await new Promise(r => setTimeout(r, 1200));
  }
})();
