// _tsdb_bulk2.cjs — clubs TSDB un par un : searchteams -> lookup_all_players. Couvre les 140 clubs du jeu.
const fs = require('fs');
const https = require('https');
const p = require('path');
const D = __dirname;

const CLUB_ART = JSON.parse(fs.readFileSync(p.join(D, '_clubart.json'), 'utf8'));
const clubsJs = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/clubs.js', 'utf8');
const gameClubs = new Map(); // cid -> nom recherche (nom anglais du club)
for (const o of clubsJs.match(/\{id:"[a-z0-9]+"[\s\S]*?squad:"[^"]*"\}/g) || []) {
  const idm = o.match(/id:"([a-z0-9]+)"/);
  if (!idm || idm[1] === 'ico') continue;
  if (CLUB_ART[idm[1]]) gameClubs.set(idm[1], CLUB_ART[idm[1]]);
}
console.log('clubs: ' + gameClubs.size);

function rawGet(url, tries) {
  tries = tries || 0;
  return new Promise((res, rej) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, r => {
      if (r.statusCode !== 200) { r.resume(); return rej(Object.assign(new Error('HTTP ' + r.statusCode), { r429: r.statusCode === 429 })); }
      let b = '';
      r.on('data', c => b += c);
      r.on('end', () => { try { res(JSON.parse(b)); } catch (e) { rej(e); } });
    }).on('error', rej);
  }).catch(e => {
    if (e.r429 && tries < 5) return new Promise(r => setTimeout(r, 30000)).then(() => rawGet(url, tries + 1));
    if (tries < 2) return new Promise(r => setTimeout(r, 4000)).then(() => rawGet(url, tries + 1));
    throw e;
  });
}
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const normK = s => norm(s).replace(/ /g, '');

(async () => {
  const t0 = Date.now();
  const indexFile = p.join(D, '_tsdb-index.json');
  const index = JSON.parse(fs.readFileSync(indexFile, 'utf8'));
  const doneFile = p.join(D, '_tsdb-teams-done.json');
  const done = new Set(fs.existsSync(doneFile) ? JSON.parse(fs.readFileSync(doneFile, 'utf8')) : []);
  let i = 0;
  for (const [cid, clubName] of gameClubs) {
    i++;
    if (done.has(cid)) continue;
    const shortName = clubName.replace(/\s*\(.*\)\s*/g, '').replace(/\bF\.?C\.?|A\.?F\.?C\.?|S\.?V\.?|CF|RB|1\.?\s*/g, '').trim() || clubName;
    let teamId = null;
    try {
      const j = await rawGet('https://www.thesportsdb.com/api/v1/json/123/searchteams.php?t=' + encodeURIComponent(shortName));
      const teams = (j.teams && Array.isArray(j.teams) ? j.teams : []) || (j.teams ? [j.teams] : []);
      const want = norm(clubName), wantShort = norm(shortName);
      let best = null;
      for (const t of teams) {
        const tn = norm(t.strTeam || ''), ta = norm(t.strAlternate || '');
        if (tn === want || ta === want || tn === wantShort) { best = t; break; }
      }
      if (!best) {
        for (const t of teams) {
          const tn = norm(t.strTeam || '');
          if (tn.includes(wantShort.split(' ')[0]) && (tn.includes(wantShort.split(' ').pop()) || wantShort.length < 4)) { best = t; break; }
        }
      }
      teamId = best && best.idTeam;
    } catch (e) { console.log('err search ' + shortName + ': ' + e.message); }
    await new Promise(r => setTimeout(r, 1500));
    if (teamId) {
      try {
        const pj = await rawGet('https://www.thesportsdb.com/api/v1/json/123/lookup_all_players.php?id=' + teamId);
        const list = (pj.player && Array.isArray(pj.player) ? pj.player : []) || (pj.player ? [pj.player] : []);
        let n = 0;
        for (const pl of list) {
          const img = pl.strCutout || pl.strThumb;
          if (!img || !pl.strPlayer) continue;
          const k = normK(pl.strPlayer);
          if (!index[k]) { index[k] = img; n++; }
        }
        console.log(cid + ' ' + shortName + ' => +' + n + ' (' + i + '/' + gameClubs.size + ', ' + Math.round((Date.now() - t0) / 1000) + 's)');
      } catch (e) { console.log('err players ' + shortName + ': ' + e.message); }
    }
    done.add(cid);
    fs.writeFileSync(doneFile, JSON.stringify([...done]));
    fs.writeFileSync(indexFile, JSON.stringify(index));
    await new Promise(r => setTimeout(r, 1500));
  }
  console.log('INDEX TSDB 2: ' + Object.keys(index).length + ' joueurs en ' + Math.round((Date.now() - t0) / 1000) + 's');
})();
