// _lg-tsdb2.cjs — phase D v2 : effectifs TSDB par club (peu de requetes) -> cutouts,
// puis recherche par joueur seulement pour les restants.
const fs = require('fs');
const https = require('https');
const p = require('path');
const ROOT = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini';
const D = ROOT + '/input/faces-work';

const SEARCH = {
  rma: 'Real Madrid', bar: 'Barcelona', atm: 'Atletico Madrid', ath: 'Athletic Bilbao',
  vil: 'Villarreal', bet: 'Real Betis', rso: 'Real Sociedad', val: 'Valencia',
  sev: 'Sevilla', cel: 'Celta Vigo', ray: 'Rayo Vallecano', osa: 'Osasuna',
  rac: 'Racing Santander', dep: 'Deportivo La Coruna', mal: 'Malaga', get: 'Getafe',
  esp: 'Espanyol', ala: 'Alaves', lev: 'Levante', elc: 'Elche'
};

const match = JSON.parse(fs.readFileSync(p.join(D, '_lg-match.json'), 'utf8'));
const noFace = JSON.parse(fs.readFileSync(p.join(D, '_lg-noface.json'), 'utf8'));
const facesFile = p.join(D, 'wiki-faces-lg.json');
const srcFile = p.join(D, '_lg-src.json');
const facesBU = JSON.parse(fs.readFileSync(facesFile, 'utf8'));
const srcBU = JSON.parse(fs.readFileSync(srcFile, 'utf8'));

const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
const CITY = {
  rma: /real madrid/, bar: /barcelona/, atm: /atletico|atlético|atletico madrid/, ath: /bilbao|athletic/,
  vil: /villarreal/, bet: /betis/, rso: /sociedad/, val: /^valencia|valencia/, sev: /sevilla/,
  cel: /celta|vigo/, ray: /rayo/, osa: /osasuna/, rac: /racing|santander/, dep: /deportivo|coruna/,
  mal: /malaga|málaga/, get: /getafe/, esp: /espanyol/, ala: /alaves|alavés/, lev: /levante/, elc: /elche/
};
// identites prouvees par le club -> recherche TSDB acceptee au nom seul ; sinon club TSDB requis
const CLUB_PROVEN = ['club', 'dewiki-club', 'club-fuzzy', 'lastresort', 'cat', 'cat-club'];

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
    if (e.r429) return new Promise(r => setTimeout(r, 180000)).then(() => rawGet(url, tries + 1 < 4 ? tries + 1 : 4));
    if (tries < 3) return new Promise(r => setTimeout(r, 5000)).then(() => rawGet(url, tries + 1));
    throw e;
  });
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

// log fichier (la capture terminal du runtime peut rater la sortie)
const _logF = p.join(D, '_lg-tsdb2.log');
try { fs.writeFileSync(_logF, 'start ' + new Date().toISOString() + '\n'); } catch (e) {}
const _clog = console.log.bind(console);
console.log = (...a) => { const s = a.join(' '); _clog(s); try { fs.appendFileSync(_logF, s + '\n'); } catch (e) {} };

(async () => {
  const t0 = Date.now();
  // joueurs manquants par club
  const byClub = {};
  for (const f of noFace) { (byClub[f.cid] = byClub[f.cid] || []).push(f); }
  const identOf = {}; // name -> identite (label)
  for (const f of noFace) if (match[f.name]) identOf[f.name] = match[f.name].label;

  let ok = 0;
  let teamCache = {};
  try { teamCache = JSON.parse(fs.readFileSync(p.join(D, '_lg-teams.json'), 'utf8')); } catch (e) {}

  for (const cid of Object.keys(byClub)) {
    const missing = byClub[cid].filter(f => !facesBU[f.name]);
    if (!missing.length) continue;
    let roster = null;
    if (teamCache[cid]) roster = teamCache[cid];
    else {
      try {
        const j = await rawGet('https://www.thesportsdb.com/api/v1/json/123/searchteams.php?t=' + encodeURIComponent(SEARCH[cid]));
        let teams = (j.teams && Array.isArray(j.teams)) ? j.teams : (j.teams ? [j.teams] : []);
        teams = teams.filter(t => (t.strSport || 'Soccer') === 'Soccer');
        const want = norm(SEARCH[cid]);
        let best = null;
        for (const t of teams) {
          const tn = norm(t.strTeam || ''), ta = norm(t.strAlternate || '');
          if (tn === want || ta.includes(want)) { best = t; break; }
        }
        if (!best) for (const t of teams) { if (norm(t.strTeam || '').includes(want.split(' ')[0]) && norm(t.strTeam || '').includes(want.split(' ').pop())) { best = t; break; } }
        if (!best) for (const t of teams) { if (norm(t.strTeam || '').includes(want.split(' ')[0])) { best = t; break; } }
        await sleep(4000);
        if (best && best.idTeam) {
          const pj = await rawGet('https://www.thesportsdb.com/api/v1/json/123/lookup_all_players.php?id=' + best.idTeam);
          roster = (pj.player && Array.isArray(pj.player)) ? pj.player : (pj.player ? [pj.player] : []);
          console.log(cid + ' => ' + best.strTeam + ' (' + best.idTeam + '): ' + roster.length + ' joueurs');
        } else console.log(cid + ': club TSDB introuvable');
        if (roster) { teamCache[cid] = roster; fs.writeFileSync(p.join(D, '_lg-teams.json'), JSON.stringify(teamCache)); }
      } catch (e) { console.log('err roster ' + cid + ': ' + e.message); }
      await sleep(4000);
    }
    if (!roster) continue;
    // match : nom complet (label) puis nom de famille unique dans l'effectif
    for (const f of missing) {
      const idents = [identOf[f.name], f.name].filter(Boolean);
      const uniq = [...new Set(idents)];
      let pick = null;
      for (const nm of uniq) {
        const ex = roster.filter(x => norm(x.strPlayer) === norm(nm));
        if (ex.length === 1) { pick = ex[0]; break; }
      }
      if (!pick) {
        for (const nm of uniq) {
          const last = nm.split(/[\s'\u2019-]+/).filter(Boolean).pop();
          const ex = roster.filter(x => norm(x.strPlayer).endsWith(norm(last)));
          if (ex.length === 1) { pick = ex[0]; break; }
        }
      }
      if (pick && (pick.strCutout || pick.strThumb)) {
        facesBU[f.name] = pick.strCutout || pick.strThumb;
        srcBU[f.name] = 'tsdb-roster:' + pick.strPlayer;
        ok++;
        console.log('  ROSTER OK: ' + f.name + ' @' + cid + ' => ' + pick.strPlayer);
      }
    }
    fs.writeFileSync(facesFile, JSON.stringify(facesBU, null, 1));
    fs.writeFileSync(srcFile, JSON.stringify(srcBU, null, 1));
  }
  console.log('ROSTERS: +' + ok + ' (' + Math.round((Date.now() - t0) / 1000) + 's) | total faces: ' + Object.keys(facesBU).length);

  // ---- 2e passe : recherche par joueur, uniquement pour les identites connues (label), lent et espacé
  const rest = noFace.filter(f => !facesBU[f.name] && match[f.name] && match[f.name].label);
  console.log('restants apres rosters (avec identite): ' + rest.length);
  let ok2 = 0;
  const review = [];
  for (const f of rest) {
    const proven = CLUB_PROVEN.includes(match[f.name].src);
    const queries = [];
    if (match[f.name] && match[f.name].label) queries.push(match[f.name].label);
    if (!queries.includes(f.name)) queries.push(f.name);
    let picked = null, pickedClubOk = false;
    for (const q of queries) {
      if (picked) break;
      let j;
      try { j = await rawGet('https://www.thesportsdb.com/api/v1/json/123/searchplayers.php?p=' + encodeURIComponent(q)); }
      catch (e) { console.log('tsdb err ' + q + ': ' + e.message); continue; }
      const arr = (j.player && Array.isArray(j.player)) ? j.player : (j.player ? [j.player] : []);
      const cands = arr.filter(x => x.strSport === 'Soccer' && (x.strCutout || x.strThumb));
      const ex = cands.filter(x => norm(x.strPlayer) === norm(q));
      if (ex.length >= 1) {
        const clubOk = ex.filter(x => CITY[f.cid].test(norm(x.strTeam || '')));
        if (clubOk.length) { picked = clubOk[0]; pickedClubOk = true; break; }
        // nom-seul desactive: homonymes trop frequents
      }
      await sleep(8000);
    }
    if (picked) {
      facesBU[f.name] = picked.strCutout || picked.strThumb;
      srcBU[f.name] = 'tsdb-search:' + picked.strPlayer + '/' + (picked.strTeam || '?') + (pickedClubOk ? '/clubOK' : '/nom-seul');
      if (!pickedClubOk && !proven) review.push(f.name + ' => ' + picked.strPlayer + ' (' + picked.strTeam + ') NON PRIS (club requis)');
      ok2++;
      console.log('  SEARCH OK: ' + f.name + ' @' + f.cid + ' => ' + picked.strPlayer + ' (' + (picked.strTeam || '?') + ')' + (pickedClubOk ? ' [club]' : ' [nom seul]'));
      fs.writeFileSync(facesFile, JSON.stringify(facesBU, null, 1));
      fs.writeFileSync(srcFile, JSON.stringify(srcBU, null, 1));
    }
    await sleep(6000);
  }
  console.log('SEARCH TSDB: +' + ok2 + ' (' + Math.round((Date.now() - t0) / 1000) + 's)');
  const rest2 = noFace.filter(f => !facesBU[f.name]);
  fs.writeFileSync(p.join(D, '_lg-noface2.json'), JSON.stringify(rest2, null, 1));
  console.log('RESTE: ' + rest2.length);
  rest2.forEach(f => console.log('  ' + f.name + ' @' + f.cid));
})();
