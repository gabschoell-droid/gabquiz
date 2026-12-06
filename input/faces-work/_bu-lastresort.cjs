// _bu-lastresort.cjs — phase E : de-wiki texte integral (nom + ville) pour identite/photo + Commons insource.
const fs = require('fs');
const https = require('https');
const p = require('path');
const ROOT = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini';
const D = ROOT + '/input/faces-work';

const CITY = { bay: 'München', lev2: 'Leverkusen', bvb: 'Dortmund', rbl: 'Leipzig', sge: 'Frankfurt', vfb: 'Stuttgart', scf: 'Freiburg', m05: 'Mainz', svw: 'Bremen', tsg: 'Hoffenheim', fcu: 'Union Berlin', fca: 'Augsburg', bmg: 'Mönchengladbach', hsv: 'Hamburg', koe: 'Köln', elv: 'Elversberg', s04: 'Schalke', scp: 'Paderborn' };
const CLUB_DE = { bay: 'Bayern München', lev2: 'Bayer 04 Leverkusen', bvb: 'Borussia Dortmund', rbl: 'RB Leipzig', sge: 'Eintracht Frankfurt', vfb: 'VfB Stuttgart', scf: 'SC Freiburg', m05: 'Mainz 05', svw: 'Werder Bremen', tsg: 'TSG Hoffenheim', fcu: 'Union Berlin', fca: 'FC Augsburg', bmg: 'Mönchengladbach', hsv: 'Hamburger SV', koe: '1. FC Köln', elv: 'SV Elversberg', s04: 'FC Schalke 04', scp: 'SC Paderborn' };
const clubData = JSON.parse(fs.readFileSync(p.join(D, '_bu-clubs.json'), 'utf8'));

const noFace = JSON.parse(fs.readFileSync(p.join(D, '_bu-noface-e.json'), 'utf8'));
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

// log fichier (la capture terminal du runtime peut rater la sortie)
const _logF = p.join(D, '_bu-lastresort.log');
try { fs.writeFileSync(_logF, 'start ' + new Date().toISOString() + '\n'); } catch (e) {}
const _clog = console.log.bind(console);
console.log = (...a) => { const s = a.join(' '); _clog(s); try { fs.appendFileSync(_logF, s + '\n'); } catch (e) {} };

(async () => {
  const t0 = Date.now();
  const P = 'PREFIX schema: <http://schema.org/>\nPREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>\nPREFIX wdt: <http://www.wikidata.org/prop/direct/>\n';

  // ---- 1. de-wiki recherche texte integral : "nom" + ville
  let pi = 0;
  for (const f of noFace) {
    if (facesBU[f.name]) continue;
    pi++;
    const name = f.name, cid = f.cid;
    const last = name.split(/[\s'\u2019-]+/).filter(Boolean).pop();
    console.log('[' + pi + '/' + noFace.length + '] ' + name + ' @' + cid + ' ...');
    let results = [];
    try {
      const u = 'https://de.wikipedia.org/w/api.php?action=query&list=search&srsearch=' + encodeURIComponent('intitle:' + last + ' ' + CITY[cid]) + '&srnamespace=0&srlimit=8&format=json';
      const j = await rawGet(u);
      results = ((j.query && j.query.search) || []).map(s => s.title);
      console.log('   de-wiki: ' + results.length + ' resultats');
    } catch (e) { console.log('dewiki err ' + name + ': ' + e.message); }
    await sleep(1600);
    if (!results.length) continue;
    // pageprops -> Q
    let qs = [];
    try {
      const u = 'https://de.wikipedia.org/w/api.php?action=query&prop=pageprops&ppprop=wikibase_item&redirects=1&format=json&titles=' + encodeURIComponent(results.join('|'));
      const j = await rawGet(u);
      Object.values(j.query.pages || {}).forEach(pg => { if (pg.pageprops && pg.pageprops.wikibase_item) qs.push({ t: pg.title, q: pg.pageprops.wikibase_item }); });
    } catch (e) { console.log('pageprops err ' + name + ': ' + e.message); continue; }
    await sleep(1200);
    if (!qs.length) continue;
    // info Q : label, desc, P54, P18, sitelink de
    const chunk = qs.map(x => '<http://www.wikidata.org/entity/' + x.q + '>').join(' ');
    const q = P + 'SELECT ?item ?lbl ?desc ?p18 ?club ?de WHERE {\n'
      + ' VALUES ?item { ' + chunk + ' }\n'
      + ' ?item rdfs:label ?lbl FILTER(LANG(?lbl)="en")\n'
      + ' OPTIONAL { ?item schema:description ?desc FILTER(LANG(?desc)="en") }\n'
      + ' OPTIONAL { ?item wdt:P18 ?p18 . }\n'
      + ' OPTIONAL { ?item wdt:P54 ?club . }\n'
      + ' OPTIONAL { ?a schema:about ?item ; schema:isPartOf <https://de.wikipedia.org/> ; schema:name ?de . }\n'
      + '}';
    const j = await sparqlRetry(q, 'q ' + name);
    await sleep(800);
    if (!j) continue;
    const info = {};
    for (const b of j.results.bindings) {
      const qid = b.item.value.split('/entity/')[1];
      if (!info[qid]) info[qid] = { lbl: b.lbl.value, desc: b.desc ? b.desc.value : '', clubs: [], p18: b.p18 ? b.p18.value.split('/').pop() : null, de: b.de ? b.de.value : null };
      if (b.club && !info[qid].clubs.includes(b.club.value)) info[qid].clubs.push(b.club.value);
    }
    const cidQ = 'http://www.wikidata.org/entity/' + ((clubData[cid] || {}).qid);
    const T = toks(name);
    const cands = qs.map(x => ({ ...x, ...info[x.q] })).filter(x => x.lbl && T.every(tk => norm(x.lbl).includes(tk)) && (!x.desc || /football|soccer/i.test(x.desc)));
    const clubCands = cands.filter(x => x.clubs.includes(cidQ));
    let pick = clubCands[0] || (cands.length === 1 ? cands[0] : null);
    if (!pick) continue;
    // image : P18 ou pageimages de/en
    let url = null;
    if (pick.p18) {
      url = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + pick.p18 + '?width=240';
      facesBU[f.name] = url; srcBU[f.name] = 'lastresort-P18:' + pick.q;
      console.log('LASTRESORT P18: ' + f.name + ' => ' + pick.lbl + ' ' + pick.q);
    } else {
      const deT = pick.t;
      try {
        const u2 = 'https://de.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail&pithumbsize=240&redirects=1&format=json&titles=' + encodeURIComponent(deT);
        const j2 = await rawGet(u2);
        const pg = Object.values((j2.query || {}).pages || {})[0];
        if (pg && pg.thumbnail && pg.thumbnail.source) url = pg.thumbnail.source;
      } catch (e) {}
      await sleep(1200);
      if (url) {
        facesBU[f.name] = url; srcBU[f.name] = 'lastresort-de:' + pick.q;
        console.log('LASTRESORT de: ' + f.name + ' => ' + pick.lbl + ' ' + pick.q + ' (de: ' + deT + ')');
      }
    }
    if (url) {
      // met a jour l'identite aussi
      match[f.name] = { qid: pick.q, label: pick.lbl, src: 'lastresort', cid, en: null, de: pick.t, fr: null, it: null, es: null, p18: pick.p18 || null, curTitle: null, alts: [] };
      fs.writeFileSync(p.join(D, '_bu-match.json'), JSON.stringify(match, null, 1));
      fs.writeFileSync(facesFile, JSON.stringify(facesBU, null, 1));
      fs.writeFileSync(srcFile, JSON.stringify(srcBU, null, 1));
    }
  }
  console.log('--- apres de-wiki: ' + Object.keys(facesBU).length + ' faces (' + Math.round((Date.now() - t0) / 1000) + 's)');

  // ---- 2. Commons insource : nom de famille + club dans les descriptions de fichiers
  let cmOk = 0;
  for (const f of noFace) {
    if (facesBU[f.name]) continue;
    const last = f.name.split(/[\s'\u2019-]+/).filter(Boolean).pop();
    const q = 'insource:"' + last + '" insource:"' + CLUB_DE[f.cid] + '"';
    let res = [];
    try {
      const u = 'https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=' + encodeURIComponent(q) + '&srnamespace=6&srlimit=20&format=json';
      const j = await rawGet(u);
      res = (j.query && j.query.search) || [];
    } catch (e) { console.log('commons err ' + f.name + ': ' + e.message); }
    await sleep(1600);
    let pick = null;
    const ln = norm(last);
    for (const s of res) {
      if (!/\.(jpe?g|png)$/i.test(s.title)) continue;
      const t = norm(s.title);
      if (t.includes(ln) && t.includes(norm(CLUB_DE[f.cid]))) { pick = s.title; break; }
    }
    // variante: titre contient le nom, la description (snippet) mentionne le club
    if (!pick) {
      for (const s of res) {
        if (!/\.(jpe?g|png)$/i.test(s.title)) continue;
        const t = norm(s.title);
        if (t.includes(ln)) { pick = s.title; break; }
      }
    }
    if (pick) {
      const fname = pick.replace(/^File:/, '');
      facesBU[f.name] = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(fname) + '?width=240';
      srcBU[f.name] = 'commons:' + fname;
      cmOk++;
      console.log('COMMONS: ' + f.name + ' @' + f.cid + ' => ' + fname);
      fs.writeFileSync(facesFile, JSON.stringify(facesBU, null, 1));
      fs.writeFileSync(srcFile, JSON.stringify(srcBU, null, 1));
    }
  }
  console.log('COMMONS: +' + cmOk);
  const rest = noFace.filter(f => !facesBU[f.name]);
  fs.writeFileSync(p.join(D, '_bu-noface3.json'), JSON.stringify(rest, null, 1));
  console.log('TOTAL faces BU: ' + Object.keys(facesBU).length + ' / 134 | reste: ' + rest.length + ' (' + Math.round((Date.now() - t0) / 1000) + 's)');
  rest.forEach(f => console.log('  RESTE: ' + f.name + ' @' + f.cid));
})();
