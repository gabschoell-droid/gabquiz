// _chants-final.cjs — récupère les URLs directs des vrais chants retenus et construit la config.
const fs = require('fs');
const https = require('https');
const p = require('path');
const D = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/input/faces-work';

const PICKS = [
  ['bay', 'File:Für Bayern (Bayernhymne).ogg', 'bay-hymne.ogg'],
  ['bar', 'File:Acapella Himne F.C. Barcelona.ogg', 'bar-himne.ogg'],
  ['rom', 'File:AS Roma Formazione Campione d\'Italia 00-01.ogg', 'rom-scudetto.ogg'],
  ['che', 'File:Chelsea fans chanting at Tottenham stadium.webm', 'che-fans.webm'],
  ['udi', 'File:INNO DEL FRIULI - Incuintri al doman.ogg', 'udi-inno-friuli.ogg'],
  ['mil', 'File:Noonelikesus.ogg', 'mil-noonelikesus.ogg'],
  ['ras4', 'File:Score Strasbourg-PSG (RCSA-Paris Saint Germain) Racing 2 - Paris 0 MERCI - DE RIEN.ogg', 'strasbourg-merci.ogg'],
  ['fcu2', 'File:Chantunion.webm', 'fcu-chantunion.webm']
];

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
  const out = {};
  for (const [key, title, localName] of PICKS) {
    try {
      const j = await rawGet('https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|size&titles=' + encodeURIComponent(title));
      const pg = Object.values(j.query.pages)[0];
      const info = pg && pg.imageinfo && pg.imageinfo[0];
      if (info) { out[key] = { title, local: localName, url: info.url, size: info.size }; console.log(key + ' => ' + info.url + ' (' + Math.round(info.size / 1024) + ' Ko)'); }
      else console.log(key + ' : INTROUVABLE');
    } catch (e) { console.log(key + ' : err ' + e.message); }
    await sleep(1500);
  }
  fs.writeFileSync(p.join(D, '_chants-final.json'), JSON.stringify(out, null, 1));
  console.log('FAIT');
})();
