// _chants-search2.cjs — passe 2 : airs traditionnels libres + chants de supporters par pays.
const fs = require('fs');
const https = require('https');
const p = require('path');
const D = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/input/faces-work';

function rawGet(url, tries) {
  tries = tries || 0;
  return new Promise((res, rej) => {
    const req = https.get(url, { headers: { 'User-Agent': 'album-panini-faces/1.0 (local research script)' } }, r => {
      if (r.statusCode === 429) { r.resume(); return rej(Object.assign(new Error('429'), { r429: true })); }
      if (r.statusCode !== 200) { r.resume(); return rej(new Error('HTTP ' + r.statusCode)); }
      let b = '';
      r.on('data', c => b += c);
      r.on('end', () => { try { res(JSON.parse(b)); } catch (e) { rej(e); } });
    });
    req.setTimeout(20000, () => { req.destroy(new Error('timeout')); });
    req.on('error', rej);
  }).catch(e => {
    if (e.r429) return new Promise(r => setTimeout(r, 30000)).then(() => rawGet(url, tries + 1 < 6 ? tries + 1 : 6));
    if (tries < 3) return new Promise(r => setTimeout(r, 3000)).then(() => rawGet(url, tries + 1));
    throw e;
  });
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const QUERIES = [
    // airs traditionnels / chansons associees a des clubs
    ['ynwa', "You'll Never Walk Alone filetype:audio"],
    ['blaydon', 'Blaydon Races filetype:audio'],
    ['johnnytodd', 'Johnny Todd filetype:audio'],
    ['zcars', 'Z-Cars filetype:audio'],
    ['goodoldarsenal', 'Good Old Arsenal filetype:audio'],
    ['sloopjohnb', 'Sloop John B filetype:audio'],
    ['landofmyfathers', 'Land of My Fathers filetype:audio'],
    ['delaroma', 'Roma Roma Roma filetype:audio'],
    ['svegliati', 'Svegliati Napoli filetype:audio'],
    ['omchant', 'supporters Marseille filetype:audio'],
    ['psgchant', 'supporters Paris filetype:audio'],
    ['saintetienne', 'supporters Saint-Étienne filetype:audio'],
    ['lorientchant', 'Mer Lupin filetype:audio'],
    // pool generique par pays
    ['pool_de', 'Fangesang filetype:audio'],
    ['pool_de2', 'Fußballfans Gesang filetype:audio'],
    ['pool_it', 'cori da stadio filetype:audio'],
    ['pool_it2', 'tifosi cori filetype:audio'],
    ['pool_fr', 'chants supporters filetype:audio'],
    ['pool_fr2', 'supporters football filetype:audio'],
    ['pool_es', 'canticos futbol filetype:audio'],
    ['pool_es2', 'aficion himno futbol filetype:audio'],
    ['pool_en', 'football fans singing filetype:audio'],
    ['pool_en2', 'soccer chant filetype:audio'],
    ['crowd2', 'football crowd singing filetype:audio'],
    ['stadium_atmo', 'stadium atmosphere filetype:audio']
  ];
  const out = {};
  for (const [key, q] of QUERIES) {
    try {
      const j = await rawGet('https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=' + encodeURIComponent(q) + '&srnamespace=6&srlimit=30&format=json');
      const res = (j.query && j.query.search) || [];
      const audio = res.filter(s => /\.(ogg|oga|wav|mp3|webm|opus|flac)$/i.test(s.title));
      out[key] = audio.map(s => s.title);
      console.log('[' + key + '] ' + audio.length + ' audio :');
      audio.slice(0, 10).forEach(t => console.log('   ' + t));
    } catch (e) { console.log('[' + key + '] err ' + e.message); }
    await sleep(1600);
  }
  fs.writeFileSync(p.join(D, '_chants-pool.json'), JSON.stringify(out, null, 1));
  console.log('FAIT');
})();
