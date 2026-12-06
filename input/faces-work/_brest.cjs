const https = require('https');
function get(url, depth) {
  depth = depth || 0;
  return new Promise((res, rej) => {
    https.get(url, { headers: { 'User-Agent': 'album-panini-faces/1.0 (personal local research script)' } }, r => {
      if ([301, 302, 307, 308].includes(r.statusCode) && r.headers.location && depth < 4) {
        r.resume();
        const next = r.headers.location.startsWith('http') ? r.headers.location : new URL(r.headers.location, url).href;
        return res(get(next, depth + 1));
      }
      let b = '';
      r.on('data', c => b += c);
      r.on('end', () => res({ code: r.statusCode, body: b }));
    }).on('error', rej);
  });
}
(async () => {
  const r = await get('https://fr.wikipedia.org/api/rest_v1/page/html/Stade_Brestois_29');
  console.log('HTTP', r.code, 'taille', r.body.length);
  const chunks = [];
  let re = /Balde|Baldé|Baldè/gi, m;
  while ((m = re.exec(r.body)) && chunks.length < 8) {
    chunks.push(r.body.slice(Math.max(0, m.index - 130), m.index + 60).replace(/<[^>]+>/g, '|').replace(/\s+/g, ' '));
  }
  console.log(chunks.join('\n---\n') || 'AUCUN Balde trouve');
})();
