const https = require('https');
function members(cat, type) {
  return new Promise(res => {
    const u = 'https://commons.wikimedia.org/w/api.php?action=query&list=categorymembers&cmtitle=' + encodeURIComponent(cat) + '&cmtype=' + (type || 'file|subcat|page') + '&cmlimit=500&format=json';
    https.get(u, { headers: { 'User-Agent': 'album-panini-faces/1.0' } }, r => {
      let b = '';
      r.on('data', c => b += c);
      r.on('end', () => {
        try { res(JSON.parse(b).query.categorymembers || []); } catch (e) { res([]); }
      });
    }).on('error', () => res([]));
  });
}
(async () => {
  const m = await members('Category:Football chants');
  console.log('=== Football chants : ' + m.length + ' membres ===');
  for (const x of m) console.log('[' + x.type + '] ' + x.title);
  // sous-categories recursives (1 niveau)
  const subs = m.filter(x => x.type === 'subcat');
  for (const s of subs) {
    await new Promise(r => setTimeout(r, 1000));
    const mm = await members(s.title);
    console.log('--- ' + s.title + ' : ' + mm.length + ' ---');
    for (const x of mm) console.log('   [' + x.type + '] ' + x.title);
  }
})();
