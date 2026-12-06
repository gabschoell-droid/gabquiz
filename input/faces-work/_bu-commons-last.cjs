// _bu-commons-last.cjs — dernier essai Commons : fichiers dont le TITRE contient nom complet/prenom+nom.
const fs = require('fs');
const https = require('https');
const p = require('path');
const D = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/input/faces-work';

const rest = JSON.parse(fs.readFileSync(p.join(D, '_bu-noface5.json'), 'utf8'));
const match = JSON.parse(fs.readFileSync(p.join(D, '_bu-match.json'), 'utf8'));
const facesFile = p.join(D, 'wiki-faces-bu.json');
const srcFile = p.join(D, '_bu-src.json');
const facesBU = JSON.parse(fs.readFileSync(facesFile, 'utf8'));
const srcBU = JSON.parse(fs.readFileSync(srcFile, 'utf8'));
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');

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
const _logF = p.join(D, '_bu-commons-last.log');
try { fs.writeFileSync(_logF, 'start\n'); } catch (e) {}
const _clog = console.log.bind(console);
console.log = (...a) => { const s = a.join(' '); _clog(s); try { fs.appendFileSync(_logF, s + '\n'); } catch (e) {} };

(async () => {
  let ok = 0;
  for (const f of rest) {
    if (facesBU[f.name]) continue;
    const label = (match[f.name] && match[f.name].label) || f.name;
    // intitle: prénom + nom de famille (les fichiers photos sportives sont souvent "Prénom Nom 2025.jpg")
    const first = label.split(/[\s'\u2019-]+/).filter(Boolean)[0] || '';
    const last = f.name.split(/[\s'\u2019-]+/).filter(Boolean).pop();
    const queries = [];
    if (first && first !== last) queries.push('intitle:' + first + ' intitle:' + last);
    queries.push('intitle:' + last + ' fußball');
    queries.push('intitle:' + last + ' footballer');
    let pick = null;
    for (const q of queries) {
      if (pick) break;
      try {
        const j = await rawGet('https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=' + encodeURIComponent(q) + '&srnamespace=6&srlimit=10&format=json');
        const hits = (j.query && j.query.search) || [];
        for (const s of hits) {
          if (!/\.(jpe?g|png)$/i.test(s.title)) continue;
          const t = norm(s.title);
          if (t.includes(norm(first)) && t.includes(norm(last))) { pick = s.title; break; }
        }
      } catch (e) { console.log('commons err ' + f.name + ': ' + e.message); }
      await sleep(1400);
    }
    if (pick) {
      const fname = pick.replace(/^File:/, '');
      facesBU[f.name] = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(fname) + '?width=240';
      srcBU[f.name] = 'commons-last:' + fname;
      ok++;
      console.log('COMMONS OK: ' + f.name + ' @' + f.cid + ' => ' + fname);
      fs.writeFileSync(facesFile, JSON.stringify(facesBU, null, 1));
      fs.writeFileSync(srcFile, JSON.stringify(srcBU, null, 1));
    } else {
      console.log('rien pour ' + f.name + ' @' + f.cid + ' (' + label + ')');
    }
  }
  console.log('COMMONS LAST: +' + ok);
  const restF = rest.filter(f => !facesBU[f.name]);
  fs.writeFileSync(p.join(D, '_bu-noface6.json'), JSON.stringify(restF, null, 1));
  console.log('TOTAL faces: ' + Object.keys(facesBU).length + ' / 134 | reste: ' + restF.length);
})();
