// _bu-cats.cjs — phase F : categories de-wiki "Fußballspieler (club)" -> identites + photos des 34 restants.
const fs = require('fs');
const https = require('https');
const p = require('path');
const ROOT = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini';
const D = ROOT + '/input/faces-work';

const CLUB_DE = {
  bay: 'FC Bayern München', lev2: 'Bayer 04 Leverkusen', bvb: 'Borussia Dortmund', rbl: 'RB Leipzig',
  sge: 'Eintracht Frankfurt', vfb: 'VfB Stuttgart', scf: 'SC Freiburg', m05: '1. FSV Mainz 05',
  svw: 'SV Werder Bremen', tsg: 'TSG 1899 Hoffenheim', fcu: '1. FC Union Berlin', fca: 'FC Augsburg',
  bmg: 'Borussia Mönchengladbach', hsv: 'Hamburger SV', koe: '1. FC Köln', elv: 'SV Elversberg',
  s04: 'FC Schalke 04', scp: 'SC Paderborn 07'
};

const rest = JSON.parse(fs.readFileSync(p.join(D, '_bu-noface2.json'), 'utf8'));
const clubData = JSON.parse(fs.readFileSync(p.join(D, '_bu-clubs.json'), 'utf8'));
const match = JSON.parse(fs.readFileSync(p.join(D, '_bu-match.json'), 'utf8'));
const facesFile = p.join(D, 'wiki-faces-bu.json');
const srcFile = p.join(D, '_bu-src.json');
const facesBU = JSON.parse(fs.readFileSync(facesFile, 'utf8'));
const srcBU = JSON.parse(fs.readFileSync(srcFile, 'utf8'));

const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
const toks = s => s.split(/[\s'\u2019-]+/).map(t => norm(t)).filter(t => t.length > 1);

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
function sparql(query) {
  const body = 'query=' + encodeURIComponent(query);
  return new Promise((res, rej) => {
    const req = https.request({
      hostname: 'query.wikidata.org', path: '/sparql?format=json', method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Accept': 'application/sparql-results+json', 'User-Agent': 'album-panini-faces/1.0 (local research script)' }
    }, r => {
      if (r.statusCode !== 200) { r.resume(); return rej(new Error('SPARQL HTTP ' + r.statusCode)); }
      let b = '';
      r.on('data', c => b += c);
      r.on('end', () => { try { res(JSON.parse(b)); } catch (e) { rej(e); } });
    });
    req.setTimeout(60000, () => { req.destroy(new Error('sparql timeout')); });
    req.on('error', rej);
    req.end(body);
  });
}
async function sparqlRetry(q, label) {
  for (let t = 0; t < 5; t++) {
    try { return await sparql(q); }
    catch (e) { console.log('SPARQL err (' + label + '): ' + e.message + ' retry ' + (t + 1)); await new Promise(r => setTimeout(r, 5000 * (t + 1))); }
  }
  return null;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

// log fichier
const _logF = p.join(D, '_bu-cats.log');
try { fs.writeFileSync(_logF, 'start\n'); } catch (e) {}
const _clog = console.log.bind(console);
console.log = (...a) => { const s = a.join(' '); _clog(s); try { fs.appendFileSync(_logF, s + '\n'); } catch (e) {} };

(async () => {
  const t0 = Date.now();
  const byClub = {};
  for (const f of rest) { if (facesBU[f.name]) continue; (byClub[f.cid] = byClub[f.cid] || []).push(f); }
  console.log('clubs a traiter: ' + Object.keys(byClub).map(c => c + ':' + byClub[c].length).join(', '));

  const P = 'PREFIX schema: <http://schema.org/>\nPREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>\nPREFIX wdt: <http://www.wikidata.org/prop/direct/>\n';

  for (const cid of Object.keys(byClub)) {
    const missing = byClub[cid].filter(f => !facesBU[f.name]);
    if (!missing.length) continue;
    // membres de la categorie (avec pagination)
    let members = [];
    for (const catName of ['Kategorie:Fußballspieler (' + CLUB_DE[cid] + ')', cid === 'svw' ? 'Kategorie:Fußballspieler (Werder Bremen)' : null].filter(Boolean)) {
      let cont = null;
      try {
        for (let page = 0; page < 12; page++) {
          let u = 'https://de.wikipedia.org/w/api.php?action=query&list=categorymembers&cmtitle=' + encodeURIComponent(catName) + '&cmlimit=500&cmtype=page&format=json';
          if (cont) u += '&cmcontinue=' + encodeURIComponent(cont);
          const j = await rawGet(u);
          const q = j.query || {};
          members.push(...((q.categorymembers) || []).map(m => m.title));
          cont = (j.continue && j.continue.cmcontinue) || null;
          if (!cont) break;
          await sleep(1200);
        }
      } catch (e) { console.log('cat err ' + cid + ': ' + e.message); }
      if (members.length) break;
      await sleep(1500);
    }
    if (!members.length) { console.log(cid + ': 0 membres'); continue; }
    // candidats par nom de famille
    const candTitles = new Set();
    for (const f of missing) {
      const last = f.name.split(/[\s'\u2019-]+/).filter(Boolean).pop();
      const T = toks(f.name);
      for (const t of members) {
        if (toks(t).some(tk => norm(tk) === norm(last)) || norm(t).includes(norm(last))) candTitles.add(t);
      }
    }
    console.log(cid + ': ' + members.length + ' membres, ' + candTitles.size + ' candidats pour ' + missing.length + ' joueurs');
    if (!candTitles.size) continue;
    // pageprops
    const titleQ = new Map();
    try {
      const arr = [...candTitles];
      for (let i = 0; i < arr.length; i += 50) {
        const chunk = arr.slice(i, i + 50);
        const j = await rawGet('https://de.wikipedia.org/w/api.php?action=query&prop=pageprops&ppprop=wikibase_item&redirects=1&format=json&titles=' + encodeURIComponent(chunk.join('|')));
        const q = j.query || {};
        const redir = {};
        (q.redirects || []).forEach(rd => { redir[rd.to] = rd.from; });
        Object.values(q.pages || {}).forEach(pg => {
          const orig = redir[pg.title] || pg.title;
          const wbi = pg.pageprops && pg.pageprops.wikibase_item;
          if (wbi) { titleQ.set(pg.title, wbi); if (orig !== pg.title) titleQ.set(orig, wbi); }
        });
        await sleep(1200);
      }
    } catch (e) { console.log('pageprops err ' + cid + ': ' + e.message); continue; }
    // info Q
    const qs = [...new Set([...titleQ.values()])];
    const info = new Map();
    for (let i = 0; i < qs.length; i += 80) {
      const chunk = qs.slice(i, i + 80);
      const q = P + 'SELECT ?item ?lbl ?desc ?p18 ?club ?de WHERE {\n'
        + ' VALUES ?item { ' + chunk.map(x => '<http://www.wikidata.org/entity/' + x + '>').join(' ') + ' }\n'
        + ' ?item rdfs:label ?lbl FILTER(LANG(?lbl)="en")\n'
        + ' OPTIONAL { ?item schema:description ?desc FILTER(LANG(?desc)="en") }\n'
        + ' OPTIONAL { ?item wdt:P18 ?p18 . }\n'
        + ' OPTIONAL { ?item wdt:P54 ?club . }\n'
        + ' OPTIONAL { ?a schema:about ?item ; schema:isPartOf <https://de.wikipedia.org/> ; schema:name ?de . }\n'
        + '}';
      const j = await sparqlRetry(q, cid + ' ' + i);
      if (j) for (const b of j.results.bindings) {
        const qid = b.item.value.split('/entity/')[1];
        if (!info.has(qid)) info.set(qid, { lbl: b.lbl.value, desc: b.desc ? b.desc.value : '', clubs: [], p18: b.p18 ? b.p18.value.split('/').pop() : null, de: b.de ? b.de.value : null });
        const inf = info.get(qid);
        if (b.club && !inf.clubs.includes(b.club.value)) inf.clubs.push(b.club.value);
      }
      await sleep(800);
    }
    const cidQ = 'http://www.wikidata.org/entity/' + ((clubData[cid] || {}).qid);
    // matching par joueur
    for (const f of missing) {
      if (facesBU[f.name]) continue;
      const last = f.name.split(/[\s'\u2019-]+/).filter(Boolean).pop();
      const T = toks(f.name);
      const cands = [];
      for (const [title, qid] of titleQ) {
        if (!info.has(qid)) continue;
        const inf = info.get(qid);
        if (!T.every(tk => norm(inf.lbl).includes(tk) || norm(title).includes(tk))) continue;
        if (inf.desc && !/football|soccer/i.test(inf.desc)) continue;
        cands.push({ title, qid, inf });
      }
      const uniq = [...new Map(cands.map(c => [c.qid, c])).values()];
      const clubC = uniq.filter(c => c.inf.clubs.includes(cidQ));
      let pick = clubC[0] || (uniq.length === 1 ? uniq[0] : null);
      if (!pick) { console.log('  ' + f.name + ' @' + cid + ': pas de match (' + uniq.length + ' candidats)'); continue; }
      // photo
      let url = null, src = null;
      if (pick.inf.p18) { url = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + pick.inf.p18 + '?width=240'; src = 'cat-P18:' + pick.qid; }
      else {
        try {
          const j2 = await rawGet('https://de.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail&pithumbsize=240&redirects=1&format=json&titles=' + encodeURIComponent(pick.title));
          const pg = Object.values((j2.query || {}).pages || {})[0];
          if (pg && pg.thumbnail && pg.thumbnail.source) { url = pg.thumbnail.source; src = 'cat-de:' + pick.qid; }
        } catch (e) {}
        await sleep(1200);
      }
      if (url) {
        facesBU[f.name] = url;
        srcBU[f.name] = src;
        match[f.name] = { qid: pick.qid, label: pick.inf.lbl, src: 'cat' + (clubC[0] ? '-club' : ''), cid, en: null, de: pick.title, fr: null, it: null, es: null, p18: pick.inf.p18 || null, curTitle: null, alts: [] };
        console.log('  CAT OK: ' + f.name + ' @' + cid + ' => ' + pick.inf.lbl + ' ' + pick.qid + ' [' + src + ']');
      } else {
        console.log('  CAT identite sans photo: ' + f.name + ' => ' + pick.inf.lbl + ' ' + pick.qid + ' (connu pour TSDB)');
        match[f.name] = { qid: pick.qid, label: pick.inf.lbl, src: 'cat' + (clubC[0] ? '-club' : ''), cid, en: null, de: pick.title, fr: null, it: null, es: null, p18: pick.inf.p18 || null, curTitle: null, alts: [] };
      }
      fs.writeFileSync(p.join(D, '_bu-match.json'), JSON.stringify(match, null, 1));
      fs.writeFileSync(facesFile, JSON.stringify(facesBU, null, 1));
      fs.writeFileSync(srcFile, JSON.stringify(srcBU, null, 1));
    }
    await sleep(1000);
  }
  const restFinal = rest.filter(f => !facesBU[f.name]);
  fs.writeFileSync(p.join(D, '_bu-noface4.json'), JSON.stringify(restFinal, null, 1));
  console.log('TOTAL: ' + Object.keys(facesBU).length + ' faces / 134 | reste: ' + restFinal.length + ' (' + Math.round((Date.now() - t0) / 1000) + 's)');
  restFinal.forEach(f => console.log('  RESTE: ' + f.name + ' @' + f.cid));
})();
