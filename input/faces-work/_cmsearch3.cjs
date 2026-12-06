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
  const tests = [
    'Lamine%20Yamal',
    'Lamine+Yamal',
    'Lamine',
    'insource:"Lamine Yamal"',
  ];
  for (const t of tests) {
    const u = 'https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=' + t + '&srnamespace=6&srlimit=5&format=json';
    const b = await get(u);
    const j = JSON.parse(b);
    const hits = (j.query && j.query.search) || [];
    console.log('Q=' + decodeURIComponent(t) + ' => ' + hits.map(s => s.title.slice(0, 55)).join(' | '));
  }
})();
