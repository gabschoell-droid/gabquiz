// _bu-match.cjs — phase B (v2) : matche les 134 sans-photo BU contre les candidats P54 de leur club.
// Non-matches avec titre : resolution via pageprops wikibase_item -> Q.
const fs = require('fs');
const https = require('https');
const p = require('path');
const ROOT = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini';
const D = ROOT + '/input/faces-work';

const clubsJs = fs.readFileSync(ROOT + '/src/data/clubs.js', 'utf8');
const faces = JSON.parse(fs.readFileSync(D + '/wiki-faces-merged.json', 'utf8'));
const titlesMerged = JSON.parse(fs.readFileSync(D + '/wiki-titles-merged.json', 'utf8'));
const clubData = JSON.parse(fs.readFileSync(D + '/_bu-clubs.json', 'utf8'));
const buClubs = new Map();
for (const o of clubsJs.match(/\{id:"[a-z0-9]+"[\s\S]*?squad:"[^"]*"\}/g) || []) {
  const lg = (o.match(/lg:"([^"]+)"/) || [])[1];
  if (lg !== 'BU') continue;
  const id = (o.match(/id:"([a-z0-9]+)"/) || [])[1];
  const sq = (o.match(/squad:"([^"]*)"/) || [])[1];
  buClubs.set(id, sq.split(';').map(s => s.split('|')[0]).filter(Boolean));
}

const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
const toks = s => s.split(/[\s'\u2019-]+/).map(t => norm(t)).filter(t => t.length > 1);
const lastTok = s => toks(s).pop() || norm(s);

const match = {};
const unmatched = [];
const log = [];

for (const [cid, names] of buClubs) {
  const cands = Object.values((clubData[cid] || {}).players || {})
    .filter(c => /football|soccer/i.test(c.desc || 'footballer'));
  for (const name of names) {
    if (faces[name]) continue;
    const curTitle = titlesMerged[name] || null;
    const T = toks(name);
    const last = lastTok(name);
    const hits = cands.filter(c => {
      const nl = norm(c.label), ne = norm(c.en || '');
      return T.every(t => nl.includes(t) || ne.includes(t));
    });
    if (hits.length >= 1) {
      const score = c => {
        const nl = norm(c.label);
        let s = 0;
        if (nl === norm(name)) s += 100;
        if (nl.endsWith(last)) s += 50;
        if (c.en) s += 5;
        if (c.p18) s += 3;
        const st = (c.starts || []).filter(Boolean).sort().pop();
        if (st) s += Math.min(10, Number(st.slice(0, 4)) - 1990);
        return s;
      };
      hits.sort((a, b) => score(b) - score(a));
      const top = hits[0];
      const tie = hits.filter(h => score(h) === score(top)).length;
      match[name] = {
        qid: top.qid, label: top.label, src: tie > 1 ? 'club-ambiguous' : 'club', cid,
        en: top.en || null, de: top.de || null, fr: top.fr || null, it: top.it || null, es: top.es || null,
        p18: top.p18 || null, curTitle, alts: hits.slice(1, 4).map(h => h.label + ' (' + h.qid + ')')
      };
      if (tie > 1) log.push('AMBIGU: ' + name + ' @' + cid + ' => ' + top.label + ' | alts: ' + match[name].alts.join(', '));
      if (curTitle && top.en && top.en !== curTitle) log.push('FIX TITRE: ' + name + ' @' + cid + ' | ancien: ' + curTitle + ' => ' + top.en + ' (' + top.label + ')');
    } else {
      const fz = cands.filter(c => norm(c.label).endsWith(last) || norm(c.en || '').endsWith(last));
      if (fz.length === 1) {
        const top = fz[0];
        match[name] = {
          qid: top.qid, label: top.label, src: 'club-fuzzy', cid,
          en: top.en || null, de: top.de || null, fr: top.fr || null, it: top.it || null, es: top.es || null,
          p18: top.p18 || null, curTitle, alts: []
        };
        log.push('FUZZY: ' + name + ' @' + cid + ' => ' + top.label + ' ' + top.qid);
      } else {
        unmatched.push({ name, cid, curTitle });
        if (fz.length > 1) log.push('FUZZY AMBIGU: ' + name + ' @' + cid + ' => ' + fz.map(f => f.label).join(', '));
      }
    }
  }
}

console.log('match club: ' + Object.keys(match).length + ' / 134 | non matches: ' + unmatched.length);
log.forEach(l => console.log(l));

// ---- non-matches avec titre : pageprops -> Q-IDs
function mwGet(url, tries) {
  tries = tries || 0;
  return new Promise((res, rej) => {
    https.get(url, { headers: { 'User-Agent': 'album-panini-faces/1.0 (local research script)' } }, r => {
      if (r.statusCode === 429) { r.resume(); return rej(Object.assign(new Error('429'), { r429: true })); }
      if (r.statusCode !== 200) { r.resume(); return rej(new Error('HTTP ' + r.statusCode)); }
      let b = '';
      r.on('data', c => b += c);
      r.on('end', () => { try { res(JSON.parse(b)); } catch (e) { rej(e); } });
    }).on('error', rej);
  }).catch(e => {
    if (e.r429) return new Promise(r => setTimeout(r, 20000)).then(() => mwGet(url, tries + 1 < 5 ? tries + 1 : 5));
    if (tries < 3) return new Promise(r => setTimeout(r, 2000)).then(() => mwGet(url, tries + 1));
    throw e;
  });
}

(async () => {
  const t0 = Date.now();
  const withTitle = unmatched.filter(u => u.curTitle);
  console.log('avec titre: ' + withTitle.length + ', sans titre: ' + (unmatched.length - withTitle.length));
  const titleQ = new Map(); // title -> Q
  const uniq = [...new Set(withTitle.map(u => u.curTitle))];
  for (let i = 0; i < uniq.length; i += 50) {
    const chunk = uniq.slice(i, i + 50);
    const url = 'https://en.wikipedia.org/w/api.php?action=query&prop=pageprops&ppprop=wikibase_item&redirects=1&format=json&titles=' + encodeURIComponent(chunk.join('|'));
    let j;
    try { j = await mwGet(url); } catch (e) { console.log('pageprops err: ' + e.message); continue; }
    const q = j.query || {};
    const redir = {};
    (q.redirects || []).forEach(rd => { redir[rd.to] = rd.from; });
    Object.values(q.pages || {}).forEach(pg => {
      const orig = redir[pg.title] || pg.title;
      const wbi = pg.pageprops && pg.pageprops.wikibase_item;
      if (wbi) { titleQ.set(pg.title, wbi); if (orig !== pg.title) titleQ.set(orig, wbi); }
    });
    console.log('pageprops ' + i + ': ' + titleQ.size + ' Q-ids (' + Math.round((Date.now() - t0) / 1000) + 's)');
  }
  let resolvedT = 0;
  const still = [];
  for (const u of unmatched) {
    if (u.curTitle && titleQ.has(u.curTitle)) {
      match[u.name] = {
        qid: titleQ.get(u.curTitle), label: u.curTitle, src: 'title', cid: u.cid,
        en: u.curTitle, de: null, fr: null, it: null, es: null, p18: null, curTitle: u.curTitle, alts: []
      };
      resolvedT++;
    } else still.push(u);
  }
  console.log('par titre: ' + resolvedT + ' | reste: ' + still.length);
  fs.writeFileSync(p.join(D, '_bu-match.json'), JSON.stringify(match, null, 1));
  fs.writeFileSync(p.join(D, '_bu-unmatched.json'), JSON.stringify(still, null, 1));
  fs.writeFileSync(p.join(D, '_bu-match-log.txt'), log.join('\n'));
  still.forEach(u => console.log('RESTE: ' + u.name + ' @' + u.cid + (u.curTitle ? ' (titre ' + u.curTitle + ')' : ' SANS TITRE')));
  console.log('PHASE B OK: ' + Object.keys(match).length + ' identites / 134, reste: ' + still.length);
})();
