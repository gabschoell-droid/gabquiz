// _bu-tsdb.cjs — phase D : photos TheSportsDB par nom complet / nom de jeu, filtre club obligatoire.
const fs = require('fs');
const https = require('https');
const p = require('path');
const ROOT = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini';
const D = ROOT + '/input/faces-work';

const CITY = {
  bay: /bayern|munich/, lev2: /leverkusen/, bvb: /dortmund/, rbl: /leipzig|red bull/,
  sge: /frankfurt/, vfb: /stuttgart/, scf: /freiburg/, m05: /mainz/, svw: /bremen|werder/,
  tsg: /hoffenheim/, fcu: /union berlin/, fca: /augsburg/, bmg: /gladbach|monchengladbach/,
  hsv: /hamburg/, koe: /koln|cologne/, elv: /elversberg/, s04: /schalke/, scp: /paderborn/
};

const match = JSON.parse(fs.readFileSync(p.join(D, '_bu-match.json'), 'utf8'));
const noFace = JSON.parse(fs.readFileSync(p.join(D, '_bu-noface.json'), 'utf8'));
const facesFile = p.join(D, 'wiki-faces-bu.json');
const srcFile = p.join(D, '_bu-src.json');
const facesBU = JSON.parse(fs.readFileSync(facesFile, 'utf8'));
const srcBU = JSON.parse(fs.readFileSync(srcFile, 'utf8'));

const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');

function rawGet(url, tries) {
  tries = tries || 0;
  return new Promise((res, rej) => {
    const req = https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, r => {
      if (r.statusCode === 429) { r.resume(); return rej(Object.assign(new Error('429'), { r429: true })); }
      if (r.statusCode !== 200) { r.resume(); return rej(new Error('HTTP ' + r.statusCode)); }
      let b = '';
      r.on('data', c => b += c);
      r.on('end', () => { try { res(JSON.parse(b)); } catch (e) { rej(e); } });
    });
    req.setTimeout(20000, () => { req.destroy(new Error('timeout')); });
    req.on('error', rej);
  }).catch(e => {
    if (e.r429) return new Promise(r => setTimeout(r, 90000)).then(() => rawGet(url, tries + 1 < 5 ? tries + 1 : 5));
    if (tries < 3) return new Promise(r => setTimeout(r, 5000)).then(() => rawGet(url, tries + 1));
    throw e;
  });
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const t0 = Date.now();
  let ok = 0, rejected = 0;
  const review = [];
  for (const f of noFace) {
    if (facesBU[f.name]) continue;
    const ident = match[f.name];
    const queries = [];
    if (ident && ident.label) queries.push(ident.label);
    if (!queries.includes(f.name)) queries.push(f.name);
    const clubRx = CITY[f.cid];
    let picked = null;
    for (const q of queries) {
      if (picked) break;
      const u = 'https://www.thesportsdb.com/api/v1/json/123/searchplayers.php?p=' + encodeURIComponent(q);
      let j;
      try { j = await rawGet(u); } catch (e) { console.log('tsdb err ' + q + ': ' + e.message); continue; }
      const arr = (j.player && Array.isArray(j.player)) ? j.player : (j.player ? [j.player] : []);
      const cands = arr.filter(x => x.strSport === 'Soccer' && (x.strCutout || x.strThumb));
      // exact name + club
      let hits = cands.filter(x => norm(x.strPlayer) === norm(q) && clubRx.test(norm(x.strTeam || '')));
      if (!hits.length) hits = cands.filter(x => norm(x.strPlayer) === norm(q));
      if (hits.length === 1) {
        picked = hits[0];
        if (!clubRx.test(norm(picked.strTeam || ''))) review.push(f.name + ' @' + f.cid + ' => ' + picked.strPlayer + ' (team: ' + picked.strTeam + ') — club non confirme');
        break;
      } else if (hits.length > 1) {
        const c2 = hits.filter(x => clubRx.test(norm(x.strTeam || '')));
        if (c2.length === 1) { picked = c2[0]; break; }
      }
      await sleep(2800);
    }
    if (picked) {
      facesBU[f.name] = picked.strCutout || picked.strThumb;
      srcBU[f.name] = 'tsdb:' + picked.strPlayer + '/' + picked.strTeam;
      ok++;
      console.log('TSDB OK: ' + f.name + ' @' + f.cid + ' => ' + picked.strPlayer + ' (' + picked.strTeam + ')');
    } else {
      rejected++;
    }
    fs.writeFileSync(facesFile, JSON.stringify(facesBU, null, 1));
    fs.writeFileSync(srcFile, JSON.stringify(srcBU, null, 1));
    await sleep(2800);
  }
  console.log('TSDB: +' + ok + ' / ' + noFace.length + ' (' + Math.round((Date.now() - t0) / 1000) + 's)');
  review.forEach(r => console.log('A REVOIR: ' + r));
  fs.writeFileSync(p.join(D, '_bu-tsdb-review.txt'), review.join('\n'));
  const rest = noFace.filter(f => !facesBU[f.name]);
  fs.writeFileSync(p.join(D, '_bu-noface2.json'), JSON.stringify(rest, null, 1));
  console.log('RESTE: ' + rest.length);
  rest.forEach(f => console.log('  ' + f.name + ' @' + f.cid));
})();
