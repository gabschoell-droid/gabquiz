const https = require('https');
function get(url) {
  return new Promise((res, rej) => {
    https.get(url, { headers: { 'User-Agent': 'album-panini-faces/1.0 (personal local research script)' } }, r => {
      let b = '';
      r.on('data', c => b += c);
      r.on('end', () => res(b));
    }).on('error', rej);
  });
}
(async () => {
  for (const q of ['Lamine Yamal', 'intitle:"Lamine Yamal"', 'Kinský', 'intitle:Kinsky']) {
    const u = 'https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=' + encodeURIComponent(q) + '&srnamespace=6&srlimit=5&format=json';
    const b = await get(u);
    const j = JSON.parse(b);
    const hits = (j.query && j.query.search) || [];
    console.log('Q="' + q + '" totalhits=' + (j.query && j.query.searchinfo ? j.query.searchinfo.totalhits : '?') + ' : ' + hits.map(s => s.title.slice(0, 60)).join(' | '));
  }
})();
