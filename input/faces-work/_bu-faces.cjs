// _bu-faces.cjs — phase C (v2) : verification des identites + recherche de-wiki, sitelinks, P18, pageimages.
const fs = require('fs');
const https = require('https');
const p = require('path');
const ROOT = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini';
const D = ROOT + '/input/faces-work';

const CITY = { bay: 'München', lev2: 'Leverkusen', bvb: 'Dortmund', rbl: 'Leipzig', sge: 'Frankfurt', vfb: 'Stuttgart', scf: 'Freiburg', m05: 'Mainz', svw: 'Bremen', tsg: 'Hoffenheim', fcu: 'Union Berlin', fca: 'Augsburg', bmg: 'Mönchengladbach', hsv: 'Hamburg', koe: 'Köln', elv: 'Elversberg', s04: 'Schalke', scp: 'Paderborn' };

const match = JSON.parse(fs.readFileSync(p.join(D, '_bu-match.json'), 'utf8'));
const unmatched = JSON.parse(fs.readFileSync(p.join(D, '_bu-unmatched.json'), 'utf8'));
const clubData = JSON.parse(fs.readFileSync(p.join(D, '_bu-clubs.json'), 'utf8'));

const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
const toks = s => s.split(/[\s'\u2019-]+/).map(t => norm(t)).filter(t => t.length > 1);

function rawGet(url, tries) {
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
    if (e.r429) return new Promise(r => setTimeout(r, 20000)).then(() => rawGet(url, tries + 1 < 6 ? tries + 1 : 6));
    if (tries < 3) return new Promise(r => setTimeout(r, 2000)).then(() => rawGet(url, tries + 1));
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

(async () => {
  const t0 = Date.now();

  // ---- C1 : les resolus par titre (src='title') ne sont pas dans les P54 du club -> suspects
  const suspects = [];
  for (const [name, r] of Object.entries(match)) {
    if (r.src !== 'title') continue;
    const inClub = (clubData[r.cid] && clubData[r.cid].players) ? clubData[r.cid].players[r.qid] : null;
    if (inClub) {
      r.de = r.de || inClub.de; r.fr = r.fr || inClub.fr; r.it = r.it || inClub.it; r.es = r.es || inClub.es;
      r.p18 = r.p18 || inClub.p18; r.label = inClub.label;
    } else suspects.push(name);
  }
  console.log('suspects: ' + suspects.length);

  // ---- C2 : recherche de-wiki pour suspects + sans-titre
  const search = [
    ...suspects.map(n => ({ name: n, cid: match[n].cid, suspect: true })),
    ...unmatched.map(u => ({ name: u.name, cid: u.cid, suspect: false }))
  ];
  console.log('recherche de-wiki pour ' + search.length + ' joueurs');
  const qSug = new Map();
  let si = 0;
  async function searchWorker() {
    while (si < search.length) {
      const r = search[si++];
      const last = r.name.split(/[\s'\u2019-]+/).filter(Boolean).pop() || r.name;
      const u = 'https://de.wikipedia.org/w/api.php?action=query&list=search&srsearch=' + encodeURIComponent('intitle:' + last + ' ' + CITY[r.cid]) + '&srnamespace=0&srlimit=6&format=json';
      try {
        const j = await rawGet(u);
        const res = ((j.query && j.query.search) || []).map(s => s.title);
        if (res.length) qSug.set(r.name, res);
      } catch (e) { console.log('dewiki search err ' + r.name + ': ' + e.message); }
      await sleep(350);
    }
  }
  await Promise.all(Array.from({ length: 4 }, searchWorker));
  console.log('suggestions de-wiki: ' + qSug.size + ' / ' + search.length + ' (' + Math.round((Date.now() - t0) / 1000) + 's)');

  const sugTitles = [...new Set([...qSug.values()].flat())];
  const titleQ = new Map();
  for (let i = 0; i < sugTitles.length; i += 50) {
    const chunk = sugTitles.slice(i, i + 50);
    const u = 'https://de.wikipedia.org/w/api.php?action=query&prop=pageprops&ppprop=wikibase_item&redirects=1&format=json&titles=' + encodeURIComponent(chunk.join('|'));
    try {
      const j = await rawGet(u);
      const q = j.query || {};
      const redir = {};
      (q.redirects || []).forEach(rd => { redir[rd.to] = rd.from; });
      Object.values(q.pages || {}).forEach(pg => {
        const orig = redir[pg.title] || pg.title;
        const wbi = pg.pageprops && pg.pageprops.wikibase_item;
        if (wbi) { titleQ.set(pg.title, wbi); if (orig !== pg.title) titleQ.set(orig, wbi); }
      });
    } catch (e) { console.log('pageprops de err: ' + e.message); }
    await sleep(300);
  }
  console.log('pageprops de: ' + titleQ.size + ' (' + Math.round((Date.now() - t0) / 1000) + 's)');

  const sugQ = [...new Set([...qSug.values()].flat().map(t => titleQ.get(t)).filter(Boolean))];
  const qInfo = new Map();
  const P = 'PREFIX schema: <http://schema.org/>\nPREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>\nPREFIX wdt: <http://www.wikidata.org/prop/direct/>\n';
  for (let i = 0; i < sugQ.length; i += 100) {
    const chunk = sugQ.slice(i, i + 100);
    const q = P + 'SELECT ?item ?lbl ?desc ?club ?de ?p18 WHERE {\n'
      + ' VALUES ?item { ' + chunk.map(x => '<http://www.wikidata.org/entity/' + x + '>').join(' ') + ' }\n'
      + ' ?item rdfs:label ?lbl FILTER(LANG(?lbl)="en")\n'
      + ' OPTIONAL { ?item schema:description ?desc FILTER(LANG(?desc)="en") }\n'
      + ' OPTIONAL { ?a schema:about ?item ; schema:isPartOf <https://de.wikipedia.org/> ; schema:name ?de . }\n'
      + ' OPTIONAL { ?item wdt:P18 ?p18 . }\n'
      + ' OPTIONAL { ?item wdt:P54 ?club . }\n'
      + '}';
    const j = await sparqlRetry(q, 'qinfo ' + i);
    if (!j) continue;
    for (const b of j.results.bindings) {
      const qid = b.item.value.split('/entity/')[1];
      if (!qInfo.has(qid)) qInfo.set(qid, { lbl: b.lbl.value, desc: b.desc ? b.desc.value : '', clubs: [], de: b.de ? b.de.value : null, p18: b.p18 ? b.p18.value.split('/').pop() : null });
      const info = qInfo.get(qid);
      if (b.club && !info.clubs.includes(b.club.value)) info.clubs.push(b.club.value);
    }
    await sleep(300);
  }
  console.log('qInfo: ' + qInfo.size + ' (' + Math.round((Date.now() - t0) / 1000) + 's)');

  const resolved2 = {}; // name -> rec (dewiki)
  for (const r of search) {
    const titles = qSug.get(r.name) || [];
    const T = toks(r.name);
    const cands = [];
    for (const t of titles) {
      const q = titleQ.get(t);
      if (!q) continue;
      const inf = qInfo.get(q);
      if (!inf) continue;
      if (!T.every(tk => norm(inf.lbl).includes(tk))) continue;
      if (inf.desc && !/football|soccer/i.test(inf.desc)) continue;
      cands.push({ q, t, inf });
    }
    const uniqQ = [...new Map(cands.map(c => [c.q, c])).values()];
    const cidQ = (clubData[r.cid] || {}).qid;
    const clubCands = cidQ ? uniqQ.filter(c => c.inf.clubs.includes('http://www.wikidata.org/entity/' + cidQ)) : [];
    let pick = null, how = null;
    if (clubCands.length >= 1) { pick = clubCands[0]; how = 'dewiki-club'; }
    else if (uniqQ.length === 1) { pick = uniqQ[0]; how = 'dewiki'; }
    if (!pick) continue;
    resolved2[r.name] = {
      name: r.name, suspect: r.suspect, cid: r.cid, qid: pick.q, label: pick.inf.lbl, src: how,
      en: null, de: pick.t, fr: null, it: null, es: null, p18: pick.inf.p18, curTitle: null,
      alts: uniqQ.slice(0, 3).map(c => c.inf.lbl + ' (' + c.q + ')')
    };
  }
  console.log('resolutions de-wiki: ' + Object.keys(resolved2).length + ' (' + Math.round((Date.now() - t0) / 1000) + 's)');

  // integration :
  // - dewiki-club (preuve P54 club) : remplace l'identite (suspect ou non)
  // - dewiki simple : identite principale pour les sans-titre ; ALT pour les suspects
  const altIdentity = {}; // name -> rec
  for (const [name, rec] of Object.entries(resolved2)) {
    if (rec.src === 'dewiki-club') {
      console.log('SWAP (preuve club): ' + name + ' => ' + rec.label + ' ' + rec.qid + ' (de: ' + rec.de + ')');
      match[name] = rec;
      delete altIdentity[name];
    } else if (rec.suspect) {
      altIdentity[name] = rec;
      console.log('ALT pour suspect: ' + name + ' => ' + rec.label + ' ' + rec.qid);
    } else {
      match[name] = rec;
      console.log('DEWIKI: ' + name + ' => ' + rec.label + ' ' + rec.qid + ' (de: ' + rec.de + ')');
    }
  }
  const finalMiss = [];
  for (const u of unmatched) if (!match[u.name]) finalMiss.push(u);
  for (const s of suspects) if (!resolved2[s]) finalMiss.push({ name: s, cid: match[s].cid, curTitle: match[s].curTitle });
  console.log('identites: ' + Object.keys(match).length + ' / 134 | alts: ' + Object.keys(altIdentity).length + ' | sans identite: ' + finalMiss.length);

  fs.writeFileSync(p.join(D, '_bu-match.json'), JSON.stringify(match, null, 1));
  fs.writeFileSync(p.join(D, '_bu-alt.json'), JSON.stringify(altIdentity, null, 1));
  fs.writeFileSync(p.join(D, '_bu-final-miss.json'), JSON.stringify(finalMiss, null, 1));

  // ---- C3 : sitelinks de tous les Q (principaux + alts)
  const allQ = [...new Set([...Object.values(match).map(r => r.qid), ...Object.values(altIdentity).map(r => r.qid)])];
  const sitelinks = new Map();
  for (let i = 0; i < allQ.length; i += 100) {
    const chunk = allQ.slice(i, i + 100);
    const q = P + 'SELECT ?item ?part ?title WHERE {\n'
      + ' VALUES ?item { ' + chunk.map(x => '<http://www.wikidata.org/entity/' + x + '>').join(' ') + ' }\n'
      + ' ?art schema:about ?item ; schema:isPartOf ?part ; schema:name ?title .\n'
      + '}';
    const j = await sparqlRetry(q, 'sitelinks ' + i);
    if (!j) continue;
    for (const b of j.results.bindings) {
      const qid = b.item.value.split('/entity/')[1];
      const m = b.part.value.match(/^https:\/\/([a-z-]+)\.wikipedia\.org\//);
      if (!m) continue;
      if (!sitelinks.has(qid)) sitelinks.set(qid, {});
      sitelinks.get(qid)[m[1]] = b.title.value;
    }
    await sleep(300);
  }
  console.log('sitelinks: ' + sitelinks.size + ' Q (' + Math.round((Date.now() - t0) / 1000) + 's)');
  fs.writeFileSync(p.join(D, '_bu-sitelinks.json'), JSON.stringify([...sitelinks.entries()]));

  // ---- C4 : faces par wiki (de en priorite), P18 d'abord
  const WIKIS = ['de', 'en', 'fr', 'it', 'es', 'nl', 'pt', 'ru', 'tr', 'pl', 'ja', 'ar', 'sr', 'hr', 'hu', 'cs', 'da', 'sv', 'uk', 'id', 'ca', 'ro', 'bg', 'eo', 'fa', 'zh'];
  const faceOfQ = {}; // qid -> url (via pageimages)
  const srcOfQ = {};
  const needByWiki = {}; // wiki -> Map(title -> qid)
  const qs = [...new Set(Object.values(match).map(r => r.qid).concat(...Object.values(altIdentity).map(r => r.qid)))];
  const p18Of = new Map();
  for (const q of qs) {
    const sl = sitelinks.get(q) || {};
    let placed = false;
    for (const w of WIKIS) {
      if (sl[w]) { if (!needByWiki[w]) needByWiki[w] = new Map(); needByWiki[w].set(sl[w], q); placed = true; break; }
    }
    if (!placed) console.log('aucun sitelink pour ' + q);
  }
  // P18 : depuis _bu-match/_bu-alt et qInfo
  for (const r of Object.values(match).concat(Object.values(altIdentity))) if (r.p18) p18Of.set(r.qid, r.p18);
  for (const [qid, inf] of qInfo) if (inf.p18) p18Of.set(qid, inf.p18);
  console.log('P18 connus: ' + p18Of.size + ' | pages a interroger: ' + Object.values(needByWiki).reduce((a, m) => a + m.size, 0));

  for (const w of WIKIS) {
    const m = needByWiki[w];
    if (!m || !m.size) continue;
    const titles = [...m.keys()];
    for (let i = 0; i < titles.length; i += 40) {
      const chunk = titles.slice(i, i + 40);
      const u = 'https://' + w + '.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail&pithumbsize=240&redirects=1&format=json&titles=' + encodeURIComponent(chunk.join('|'));
      let j;
      try { j = await rawGet(u); } catch (e) { console.log('pageimages ' + w + ' err: ' + e.message); continue; }
      const q = j.query || {};
      const redir = {};
      (q.redirects || []).forEach(rd => { redir[norm(rd.to)] = rd.from; });
      let got = 0;
      Object.values(q.pages || {}).forEach(pg => {
        const orig = redir[norm(pg.title)] || pg.title;
        const qid = m.get(orig) || m.get(pg.title);
        if (pg.thumbnail && pg.thumbnail.source && qid && !faceOfQ[qid]) {
          faceOfQ[qid] = pg.thumbnail.source;
          srcOfQ[qid] = w + '.wiki';
          got++;
        }
      });
      console.log('pageimages ' + w + ': +' + got + ' (' + Math.round((Date.now() - t0) / 1000) + 's)');
      await sleep(400);
    }
  }

  // ---- C5 : assemblage name -> url (principal, alt en secours)
  const facesBU = {}, srcBU = {};
  for (const [name, r] of Object.entries(match)) {
    let u = null, s = null;
    if (r.p18) { u = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + r.p18 + '?width=240'; s = 'P18:' + r.qid; }
    else if (faceOfQ[r.qid]) { u = faceOfQ[r.qid]; s = srcOfQ[r.qid] + ':' + r.qid; }
    if (!u) {
      const alt = altIdentity[name];
      if (alt) {
        if (alt.p18) { u = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + alt.p18 + '?width=240'; s = 'ALT-P18:' + alt.qid; }
        else if (faceOfQ[alt.qid]) { u = faceOfQ[alt.qid]; s = 'ALT-' + srcOfQ[alt.qid] + ':' + alt.qid; }
      }
    }
    if (u) { facesBU[name] = u; srcBU[name] = s; }
  }
  fs.writeFileSync(p.join(D, 'wiki-faces-bu.json'), JSON.stringify(facesBU, null, 1));
  fs.writeFileSync(p.join(D, '_bu-src.json'), JSON.stringify(srcBU, null, 1));
  console.log('FACES BU: ' + Object.keys(facesBU).length + ' / 134 (' + Math.round((Date.now() - t0) / 1000) + 's)');
  const noFace = [];
  for (const [name, r] of Object.entries(match)) if (!facesBU[name]) noFace.push(name + ' @' + r.cid + ' (' + r.label + ' ' + r.qid + ')');
  for (const f of finalMiss) noFace.push(f.name + ' @' + f.cid + ' (PAS D IDENTITE)');
  fs.writeFileSync(p.join(D, '_bu-noface.json'), JSON.stringify(noFace, null, 1));
  noFace.forEach(x => console.log('SANS PHOTO: ' + x));
})();
