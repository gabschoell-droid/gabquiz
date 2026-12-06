// _tsdb_bulk.cjs — charge les effectifs TSDB club par club (1 requete/club) -> index nom->photo.
const fs = require('fs');
const https = require('https');
const p = require('path');
const D = __dirname;

// ligues du jeu -> noms TSDB
const LEAGUES = [
  'English Premier League', 'Spanish La Liga', 'German Bundesliga',
  'Italian Serie A', 'French Ligue 1', 'English League Championship',
  'English League One', 'German 2. Bundesliga', 'French Ligue 2'
];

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
  const index = fs.existsSync(indexFile) ? JSON.parse(fs.readFileSync(indexFile, 'utf8')) : {}; // normFull -> url
  const doneTeams = new Set(fs.existsSync(p.join(D, '_tsdb-done.json')) ? JSON.parse(fs.readFileSync(p.join(D, '_tsdb-done.json'), 'utf8')) : []);
  for (const lg of LEAGUES) {
    try {
      const j = await rawGet('https://www.thesportsdb.com/api/v1/json/123/search_all_teams.php?l=' + encodeURIComponent(lg));
      const teams = (j.teams && Array.isArray(j.teams) ? j.teams : []) || (j.teams ? [j.teams] : []);
      console.log(lg + ': ' + teams.length + ' equipes');
      for (const t of teams) {
        const tid = t.idTeam;
        if (!tid || doneTeams.has(tid)) continue;
        try {
          const pj = await rawGet('https://www.thesportsdb.com/api/v1/json/123/lookup_all_players.php?id=' + tid);
          const list = (pj.player && Array.isArray(pj.player) ? pj.player : []) || (pj.player ? [pj.player] : []);
          for (const pl of list) {
            const img = pl.strCutout || pl.strThumb;
            if (!img || !pl.strPlayer) continue;
            const k = normK(pl.strPlayer);
            if (!index[k]) index[k] = img;
          }
          doneTeams.add(tid);
          fs.writeFileSync(indexFile, JSON.stringify(index));
          fs.writeFileSync(p.join(D, '_tsdb-done.json'), JSON.stringify([...doneTeams]));
        } catch (e) { console.log('  err team ' + t.strTeam + ': ' + e.message); }
        await new Promise(r => setTimeout(r, 1800));
      }
    } catch (e) { console.log('err league ' + lg + ': ' + e.message); }
  }
  console.log('INDEX TSDB: ' + Object.keys(index).length + ' joueurs indexes en ' + Math.round((Date.now() - t0) / 1000) + 's');
})();
