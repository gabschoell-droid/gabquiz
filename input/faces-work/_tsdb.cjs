// _tsdb.cjs — TheSportsDB headshots pour les joueurs IC/PL/SA sans photo libre.
const fs = require('fs');
const https = require('https');
const p = require('path');
const D = __dirname;

const clubsJs = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/clubs.js', 'utf8');
const players = new Map(); // name -> {club, lg}
for (const o of clubsJs.match(/\{id:"[a-z0-9]+"[\s\S]*?squad:"[^"]*"\}/g) || []) {
  const idm = o.match(/id:"([a-z0-9]+)"/), lgm = o.match(/lg:"([A-Z2]+)"/), clm = o.match(/club:"([^"]+)"/), sqm = o.match(/squad:"([^"]*)"/);
  if (!idm || !sqm || !clm) continue;
  const lg = idm[1] === 'ico' ? 'IC' : (lgm ? lgm[1] : null);
  for (const s of sqm[1].split(';')) {
    const t = s.split('|');
    if (t[0] && (lg === 'IC' || lg === 'PL' || lg === 'SA')) players.set(t[0], clm[1]);
  }
}
const resolved = new Map();
for (const f of fs.readdirSync(D)) {
  if (f.startsWith('titles-') && f.endsWith('.json')) {
    for (const x of JSON.parse(fs.readFileSync(p.join(D, f), 'utf8'))) {
      if (x.title && x.status !== 'error') resolved.set(x.name, x.title);
    }
  }
}
for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync(p.join(D, 'overrides.json'), 'utf8')))) resolved.set(k, v);
const faces = JSON.parse(fs.readFileSync(p.join(D, 'wiki-faces-merged.json'), 'utf8'));
const need = [];
for (const [n, club] of players) {
  if (faces[n] || !resolved.get(n)) continue;
  need.push({ name: n, club, full: resolved.get(n) });
}
console.log('IC/PL/SA sans photo: ' + need.length);

function rawGet(url, tries) {
  tries = tries || 0;
  return new Promise((res, rej) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, r => {
      if (r.statusCode !== 200) { r.resume(); return rej(new Error('HTTP ' + r.statusCode)); }
      let b = '';
      r.on('data', c => b += c);
      r.on('end', () => { try { res(JSON.parse(b)); } catch (e) { rej(e); } });
    }).on('error', rej);
  }).catch(e => {
    if (tries < 3) return new Promise(r => setTimeout(r, 6000)).then(() => rawGet(url, tries + 1));
    throw e;
  });
}
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');

(async () => {
  const t0 = Date.now();
  const saveFile = p.join(D, 'wiki-faces-tsdb.json');
  const found = fs.existsSync(saveFile) ? JSON.parse(fs.readFileSync(saveFile, 'utf8')) : {};
  let ok = 0, none = 0, err = 0;
  const missList = [];
  for (const x of need) {
    if (found[x.name]) continue;
    // essayer nom complet (sans qualificateur wiki), puis nom du jeu
    const plain = x.full.replace(/\s*\([^)]*\)\s*$/, '').trim();
    const queries = [...new Set([plain, x.name])];
    let img = null, matched = '';
    for (const q of queries) {
      try {
        const j = await rawGet('https://www.thesportsdb.com/api/v1/json/123/searchplayers.php?p=' + encodeURIComponent(q));
        const list = (j.player && Array.isArray(j.player) ? j.player : []) || (j.player ? [j.player] : []);
        // pick: nom complet identique (norm), sinon nom du jeu, priorite strCutout
        let best = null;
        for (const c of list) {
          if (c.strSport && c.strSport !== 'Soccer') continue;
          const np = norm(c.strPlayer);
          if (np === norm(q)) { best = c; break; }
        }
        if (!best) {
          const npName = norm(x.name);
          for (const c of list) {
            if (c.strSport && c.strSport !== 'Soccer') continue;
            if (norm(c.strPlayer) === npName) { best = c; break; }
          }
        }
        if (best) {
          const u = best.strCutout || best.strThumb;
          if (u) { img = u; matched = best.strPlayer + ' (' + (best.strTeam || '?') + ')'; break; }
        }
      } catch (e) { err++; break; }
      await new Promise(r => setTimeout(r, 6000));
    }
    if (img) {
      found[x.name] = img;
      ok++;
      fs.writeFileSync(saveFile, JSON.stringify(found, null, 1));
    } else { none++; missList.push(x.name + ' @' + x.club); }
    const done = ok + none;
    if (done % 20 === 0) console.log('[' + done + '/' + need.length + '] ok=' + ok + ' rien=' + none + ' err=' + err + ' (' + Math.round((Date.now() - t0) / 1000) + 's)');
    await new Promise(r => setTimeout(r, 6000));
  }
  fs.writeFileSync(saveFile, JSON.stringify(found, null, 1));
  fs.writeFileSync(p.join(D, '_tsdb-miss.json'), JSON.stringify(missList, null, 1));
  console.log('TSDB: ok=' + ok + ' rien=' + none + ' err=' + err + ' en ' + Math.round((Date.now() - t0) / 1000) + 's');
})();
