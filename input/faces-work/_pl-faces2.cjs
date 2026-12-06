// _pl-faces2.cjs — phase C v3, etape 1 : sitelinks des identites connues + P18/pageimages + TSDB local.
const fs = require('fs');
const https = require('https');
const p = require('path');
const ROOT = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini';
const D = ROOT + '/input/faces-work';

const match = JSON.parse(fs.readFileSync(p.join(D, '_pl-match.json'), 'utf8'));
const unmatched = JSON.parse(fs.readFileSync(p.join(D, '_pl-unmatched.json'), 'utf8'));
const tsdbIndex = JSON.parse(fs.readFileSync(p.join(D, '_tsdb-index.json'), 'utf8'));

const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
const normK = s => norm(s);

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
    if (tries < 3) return new Promise(r => setTimeout(r, 2500)).then(() => rawGet(url, tries + 1));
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

(async () => {
  const t0 = Date.now();
  const P = 'PREFIX schema: <http://schema.org/>\nPREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>\nPREFIX wdt: <http://www.wikidata.org/prop/direct/>\n';

  // ---- 1. P18 via SPARQL pour tous les Q connus (rattrape ceux manquant dans _pl-clubs)
  const allQ = [...new Set(Object.values(match).map(r => r.qid))];
  const p18Of = new Map();
  for (let i = 0; i < allQ.length; i += 100) {
    const chunk = allQ.slice(i, i + 100);
    const q = P + 'SELECT ?item ?p18 WHERE { VALUES ?item { ' + chunk.map(x => '<http://www.wikidata.org/entity/' + x + '>').join(' ') + ' } OPTIONAL { ?item wdt:P18 ?p18 . } }';
    const j = await sparqlRetry(q, 'p18 ' + i);
    if (j) for (const b of j.results.bindings) if (b.p18) p18Of.set(b.item.value.split('/entity/')[1], b.p18.value.split('/').pop());
    await sleep(250);
  }
  console.log('P18: ' + p18Of.size + ' / ' + allQ.length + ' Q (' + Math.round((Date.now() - t0) / 1000) + 's)');

  // ---- 2. sitelinks de tous les Q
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
    await sleep(250);
  }
  console.log('sitelinks: ' + sitelinks.size + ' Q (' + Math.round((Date.now() - t0) / 1000) + 's)');
  fs.writeFileSync(p.join(D, '_pl-sitelinks.json'), JSON.stringify([...sitelinks.entries()]));

  // ---- 3. faces : P18 d'abord, sinon pageimages par wiki (de > en > fr > it > es > ...)
  const WIKIS = ['en', 'fr', 'es', 'de', 'it', 'nl', 'pt', 'ru', 'tr', 'pl', 'ja', 'ar', 'sr', 'hr', 'hu', 'cs', 'da', 'sv', 'uk', 'id'];
  const facesBU = {}, srcBU = {};
  const needByWiki = {}; // wiki -> Map(title -> name)
  const qOfName = {};
  for (const [name, r] of Object.entries(match)) {
    qOfName[name] = r.qid;
    const p18 = r.p18 || p18Of.get(r.qid);
    if (p18) { facesBU[name] = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + p18 + '?width=240'; srcBU[name] = 'P18:' + r.qid; continue; }
    const sl = sitelinks.get(r.qid) || {};
    let placed = false;
    for (const w of WIKIS) {
      if (sl[w]) { if (!needByWiki[w]) needByWiki[w] = new Map(); needByWiki[w].set(sl[w], name); placed = true; break; }
    }
    if (!placed) console.log('PAS DE SITELINK: ' + name + ' (' + r.qid + ')');
  }
  console.log('P18: ' + Object.keys(facesBU).length + ' faces | pages a interroger: ' + Object.values(needByWiki).reduce((a, m) => a + m.size, 0));

  for (const w of WIKIS) {
    const m = needByWiki[w];
    if (!m || !m.size) continue;
    const titles = [...m.keys()];
    for (let i = 0; i < titles.length; i += 30) {
      const chunk = titles.slice(i, i + 30);
      const u = 'https://' + w + '.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail&pithumbsize=240&redirects=1&format=json&titles=' + encodeURIComponent(chunk.join('|'));
      let j;
      try { j = await rawGet(u); } catch (e) { console.log('pageimages ' + w + ' err: ' + e.message); continue; }
      const q = j.query || {};
      const redir = {};
      (q.redirects || []).forEach(rd => { redir[norm(rd.to)] = rd.from; });
      let got = 0;
      Object.values(q.pages || {}).forEach(pg => {
        const orig = redir[norm(pg.title)] || pg.title;
        const nm = m.get(orig) || m.get(pg.title);
        if (pg.thumbnail && pg.thumbnail.source && nm && !facesBU[nm]) { facesBU[nm] = pg.thumbnail.source; srcBU[nm] = w + '.wiki:' + qOfName[nm]; got++; }
      });
      if (got) console.log('pageimages ' + w + ': +' + got + ' (' + Math.round((Date.now() - t0) / 1000) + 's)');
      await sleep(700);
    }
  }
  console.log('apres wiki: ' + Object.keys(facesBU).length + ' faces / ' + Object.keys(match).length + ' identites (' + Math.round((Date.now() - t0) / 1000) + 's)');
  fs.writeFileSync(p.join(D, 'wiki-faces-pl.json'), JSON.stringify(facesBU, null, 1));
  fs.writeFileSync(p.join(D, '_pl-src.json'), JSON.stringify(srcBU, null, 1));

  // ---- 4. TSDB : par nom complet (label Wikidata) puis par nom unique
  let tsdbOk = 0;
  for (const [name, r] of Object.entries(match)) {
    if (facesBU[name]) continue;
    const cands = [normK(r.label)].filter(Boolean);
    for (const c of cands) {
      if (tsdbIndex[c]) { facesBU[name] = tsdbIndex[c]; srcBU[name] = 'tsdb-full:' + c; tsdbOk++; break; }
    }
  }
  // noms de famille uniques dans l'index pour les joueurs sans identite ou toujours sans face
  const keys = Object.keys(tsdbIndex);
  for (const [name, r] of Object.entries(match)) {
    if (facesBU[name]) continue;
    const last = normK((r.label || name).split(/[\s'\u2019-]+/).pop());
    const hits = keys.filter(k => k.endsWith(last));
    if (hits.length === 1) { facesBU[name] = tsdbIndex[hits[0]]; srcBU[name] = 'tsdb-last:' + hits[0]; tsdbOk++; }
    else if (hits.length > 1) console.log('TSDB ambigu ' + name + ': ' + hits.join(', '));
  }
  console.log('TSDB local: +' + tsdbOk + ' => ' + Object.keys(facesBU).length + ' faces (' + Math.round((Date.now() - t0) / 1000) + 's)');
  fs.writeFileSync(p.join(D, 'wiki-faces-pl.json'), JSON.stringify(facesBU, null, 1));
  fs.writeFileSync(p.join(D, '_pl-src.json'), JSON.stringify(srcBU, null, 1));

  const noFace = [];
  for (const [name, r] of Object.entries(match)) if (!facesBU[name]) noFace.push({ name, cid: r.cid, label: r.label, qid: r.qid, src: r.src });
  for (const u of unmatched) if (!match[u.name]) noFace.push({ name: u.name, cid: u.cid, label: null, qid: null, src: 'sans-identite' });
  fs.writeFileSync(p.join(D, '_pl-noface.json'), JSON.stringify(noFace, null, 1));
  console.log('RESTE SANS PHOTO: ' + noFace.length);
  noFace.forEach(x => console.log('  ' + x.name + ' @' + x.cid + (x.label ? ' (' + x.label + ')' : '')));
})();
