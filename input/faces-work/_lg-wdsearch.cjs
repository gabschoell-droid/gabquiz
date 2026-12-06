// _lg-wdsearch.cjs — phase G : recherche Wikidata pour les 20 derniers, validation P54 club + photo.
const fs = require('fs');
const https = require('https');
const p = require('path');
const ROOT = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini';
const D = ROOT + '/input/faces-work';

const rest = JSON.parse(fs.readFileSync(p.join(D, '_lg-noface2.json'), 'utf8'));
const clubData = JSON.parse(fs.readFileSync(p.join(D, '_lg-clubs.json'), 'utf8'));
const match = JSON.parse(fs.readFileSync(p.join(D, '_lg-match.json'), 'utf8'));
const facesFile = p.join(D, 'wiki-faces-lg.json');
const srcFile = p.join(D, '_lg-src.json');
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
const _logF = p.join(D, '_lg-wdsearch.log');
try { fs.writeFileSync(_logF, 'start\n'); } catch (e) {}
const _clog = console.log.bind(console);
console.log = (...a) => { const s = a.join(' '); _clog(s); try { fs.appendFileSync(_logF, s + '\n'); } catch (e) {} };

(async () => {
  const t0 = Date.now();
  const P = 'PREFIX schema: <http://schema.org/>\nPREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>\nPREFIX wdt: <http://www.wikidata.org/prop/direct/>\n';
  const todo = rest.filter(f => !facesBU[f.name]);
  console.log('a traiter: ' + todo.length);

  // 1) recherche wikidata par nom (ou label connu)
  const candMap = new Map(); // name -> [Q]
  for (const f of todo) {
    const label = match[f.name] && match[f.name].label;
    const qs = label && label !== f.name ? [label, f.name] : [f.name];
    const seen = new Set();
    for (const q of qs) {
      if (seen.has(q)) continue;
      seen.add(q);
      try {
        const j = await rawGet('https://www.wikidata.org/w/api.php?action=query&list=search&srsearch=' + encodeURIComponent(q + ' footballer') + '&srnamespace=0&srlimit=6&format=json');
        const res = (j.query && j.query.search || []).map(s => s.title).filter(x => /^Q\d+$/.test(x));
        if (!candMap.has(f.name)) candMap.set(f.name, []);
        candMap.get(f.name).push(...res);
        console.log('  search ' + f.name + ' "' + q + '": ' + res.length + ' Q (' + Math.round((Date.now() - t0) / 1000) + 's)');
      } catch (e) { console.log('wdsearch err ' + f.name + ': ' + e.message); }
      await sleep(1200);
    }
  }
  console.log('recherches faites (' + Math.round((Date.now() - t0) / 1000) + 's)');

  // 2) qInfo : label, desc, P54, P18, sitelinks (toutes langues)
  const allQ = [...new Set([...candMap.values()].flat())];
  const info = new Map();
  for (let i = 0; i < allQ.length; i += 80) {
    const chunk = allQ.slice(i, i + 80);
    const q = P + 'SELECT ?item ?lbl ?desc ?p18 ?club ?part ?title WHERE {\n'
      + ' VALUES ?item { ' + chunk.map(x => '<http://www.wikidata.org/entity/' + x + '>').join(' ') + ' }\n'
      + ' ?item rdfs:label ?lbl FILTER(LANG(?lbl)="en")\n'
      + ' OPTIONAL { ?item schema:description ?desc FILTER(LANG(?desc)="en") }\n'
      + ' OPTIONAL { ?item wdt:P18 ?p18 . }\n'
      + ' OPTIONAL { ?item wdt:P54 ?club . }\n'
      + ' OPTIONAL { ?art schema:about ?item ; schema:isPartOf ?part ; schema:name ?title . }\n'
      + '}';
    const j = await sparqlRetry(q, 'qinfo ' + i);
    if (j) for (const b of j.results.bindings) {
      const qid = b.item.value.split('/entity/')[1];
      if (!info.has(qid)) info.set(qid, { lbl: b.lbl.value, desc: b.desc ? b.desc.value : '', clubs: [], p18: b.p18 ? b.p18.value.split('/').pop() : null, wiki: {} });
      const inf = info.get(qid);
      if (b.club && !inf.clubs.includes(b.club.value)) inf.clubs.push(b.club.value);
      const wm = b.part && b.part.value.match(/^https:\/\/([a-z-]+)\.wikipedia\.org\//);
      if (b.title && wm) inf.wiki[wm[1]] = b.title.value;
    }
    await sleep(800);
  }
  console.log('qInfo: ' + info.size + ' Q (' + Math.round((Date.now() - t0) / 1000) + 's)');

  // 3) matching : tokens du nom dans le label + P54 club (fort) ; photo par wiki priorite
  const WIKIS = ['en', 'de', 'fr', 'it', 'es', 'nl', 'pt', 'ru', 'tr', 'pl', 'ja', 'hu', 'cs', 'sv', 'da'];
  for (const f of todo) {
    if (facesBU[f.name]) continue;
    const T = toks(f.name);
    const cidQ = 'http://www.wikidata.org/entity/' + ((clubData[f.cid] || {}).qid);
    const cands = [];
    for (const q of [...new Set(candMap.get(f.name) || [])]) {
      const inf = info.get(q);
      if (!inf) continue;
      if (!T.every(tk => norm(inf.lbl).includes(tk))) continue;
      if (inf.desc && !/football|soccer/i.test(inf.desc)) continue;
      cands.push({ q, inf });
    }
    if (!cands.length) { console.log('AUCUN CANDIDAT: ' + f.name); continue; }
    const clubC = cands.filter(c => c.inf.clubs.includes(cidQ));
    const pick = clubC[0] || (cands.length === 1 ? cands[0] : null);
    if (!pick) { console.log('AMBIGU: ' + f.name + ' => ' + cands.map(c => c.inf.lbl).join(' | ')); continue; }
    // photo : P18 puis pageimages par wiki
    let url = null, src = null;
    if (pick.inf.p18) { url = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + pick.inf.p18 + '?width=240'; src = 'g-P18:' + pick.q; }
    else {
      for (const w of WIKIS) {
        const title = pick.inf.wiki[w];
        if (!title) continue;
        try {
          const j = await rawGet('https://' + w + '.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail&pithumbsize=240&redirects=1&format=json&titles=' + encodeURIComponent(title));
          const pg = Object.values((j.query || {}).pages || {})[0];
          if (pg && pg.thumbnail && pg.thumbnail.source) { url = pg.thumbnail.source; src = 'g-' + w + ':' + pick.q; break; }
        } catch (e) {}
        await sleep(1000);
      }
    }
    if (url) {
      facesBU[f.name] = url;
      srcBU[f.name] = src;
      match[f.name] = { qid: pick.q, label: pick.inf.lbl, src: 'wdsearch' + (clubC[0] ? '-club' : ''), cid: f.cid, en: pick.inf.wiki.en || null, de: pick.inf.wiki.de || null, fr: null, it: null, es: null, p18: pick.inf.p18 || null, curTitle: null, alts: [] };
      console.log('G OK: ' + f.name + ' @' + f.cid + ' => ' + pick.inf.lbl + ' ' + pick.q + ' [' + src + ']');
    } else {
      console.log('G identite sans photo: ' + f.name + ' => ' + pick.inf.lbl + ' ' + pick.q);
      if (!match[f.name] || !match[f.name].qid) match[f.name] = { qid: pick.q, label: pick.inf.lbl, src: 'wdsearch' + (clubC[0] ? '-club' : ''), cid: f.cid, en: null, de: null, fr: null, it: null, es: null, p18: null, curTitle: null, alts: [] };
    }
    fs.writeFileSync(p.join(D, '_lg-match.json'), JSON.stringify(match, null, 1));
    fs.writeFileSync(facesFile, JSON.stringify(facesBU, null, 1));
    fs.writeFileSync(srcFile, JSON.stringify(srcBU, null, 1));
  }
  const restFinal = todo.filter(f => !facesBU[f.name]);
  fs.writeFileSync(p.join(D, '_lg-noface5.json'), JSON.stringify(restFinal, null, 1));
  console.log('TOTAL: ' + Object.keys(facesBU).length + ' / 134 | reste: ' + restFinal.length + ' (' + Math.round((Date.now() - t0) / 1000) + 's)');
  restFinal.forEach(f => console.log('  RESTE: ' + f.name + ' @' + f.cid));
})();
