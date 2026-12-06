// _lg-lastresort.cjs — phase E La Liga : recherche es-wiki texte integral (nom + club) pour identite/photo.
const fs = require('fs');
const https = require('https');
const p = require('path');
const ROOT = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini';
const D = ROOT + '/input/faces-work';

const CITY = { rma: 'Real Madrid', bar: 'Barcelona', atm: 'Atlético', ath: 'Athletic', vil: 'Villarreal', bet: 'Betis', rso: 'Real Sociedad', val: 'Valencia', sev: 'Sevilla', cel: 'Celta', ray: 'Rayo Vallecano', osa: 'Osasuna', rac: 'Racing Santander', dep: 'Deportivo', mal: 'Málaga', get: 'Getafe', esp: 'Espanyol', ala: 'Alavés', lev: 'Levante', elc: 'Elche' };

const clubData = JSON.parse(fs.readFileSync(p.join(D, '_lg-clubs.json'), 'utf8'));
const noFace = JSON.parse(fs.readFileSync(p.join(D, '_lg-noface-e.json'), 'utf8'));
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
const _logF = p.join(D, '_lg-lastresort.log');
try { fs.writeFileSync(_logF, 'start\n'); } catch (e) {}
const _clog = console.log.bind(console);
console.log = (...a) => { const s = a.join(' '); _clog(s); try { fs.appendFileSync(_logF, s + '\n'); } catch (e) {} };

(async () => {
  const t0 = Date.now();
  const P = 'PREFIX schema: <http://schema.org/>\nPREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>\nPREFIX wdt: <http://www.wikidata.org/prop/direct/>\n';

  let pi = 0;
  for (const f of noFace) {
    if (facesBU[f.name]) continue;
    pi++;
    const name = f.name, cid = f.cid;
    const last = name.split(/[\s'\u2019-]+/).filter(Boolean).pop();
    console.log('[' + pi + '/' + noFace.length + '] ' + name + ' @' + cid + ' ...');
    let results = [];
    try {
      const u = 'https://es.wikipedia.org/w/api.php?action=query&list=search&srsearch=' + encodeURIComponent('intitle:' + last + ' ' + CITY[cid]) + '&srnamespace=0&srlimit=8&format=json';
      const j = await rawGet(u);
      results = ((j.query && j.query.search) || []).map(s => s.title);
      console.log('   es-wiki: ' + results.length + ' resultats');
    } catch (e) { console.log('eswiki err ' + name + ': ' + e.message); }
    await sleep(1600);
    if (!results.length) continue;
    let qs = [];
    try {
      const u = 'https://es.wikipedia.org/w/api.php?action=query&prop=pageprops&ppprop=wikibase_item&redirects=1&format=json&titles=' + encodeURIComponent(results.join('|'));
      const j = await rawGet(u);
      Object.values(j.query.pages || {}).forEach(pg => { if (pg.pageprops && pg.pageprops.wikibase_item) qs.push({ t: pg.title, q: pg.pageprops.wikibase_item }); });
    } catch (e) { console.log('pageprops err ' + name + ': ' + e.message); continue; }
    await sleep(1200);
    if (!qs.length) continue;
    const chunk = qs.map(x => '<http://www.wikidata.org/entity/' + x.q + '>').join(' ');
    const q = P + 'SELECT ?item ?lbl ?desc ?p18 ?club ?es WHERE {\n'
      + ' VALUES ?item { ' + chunk + ' }\n'
      + ' ?item rdfs:label ?lbl FILTER(LANG(?lbl)="en")\n'
      + ' OPTIONAL { ?item schema:description ?desc FILTER(LANG(?desc)="en") }\n'
      + ' OPTIONAL { ?item wdt:P18 ?p18 . }\n'
      + ' OPTIONAL { ?item wdt:P54 ?club . }\n'
      + ' OPTIONAL { ?a schema:about ?item ; schema:isPartOf <https://es.wikipedia.org/> ; schema:name ?es . }\n'
      + '}';
    const j = await sparqlRetry(q, 'q ' + name);
    await sleep(800);
    if (!j) continue;
    const info = {};
    for (const b of j.results.bindings) {
      const qid = b.item.value.split('/entity/')[1];
      if (!info[qid]) info[qid] = { lbl: b.lbl.value, desc: b.desc ? b.desc.value : '', clubs: [], p18: b.p18 ? b.p18.value.split('/').pop() : null, es: b.es ? b.es.value : null };
      if (b.club && !info[qid].clubs.includes(b.club.value)) info[qid].clubs.push(b.club.value);
    }
    const cidQ = 'http://www.wikidata.org/entity/' + ((clubData[cid] || {}).qid);
    const T = toks(name);
    const cands = qs.map(x => ({ ...x, ...info[x.q] })).filter(x => x.lbl && T.every(tk => norm(x.lbl).includes(tk)) && (!x.desc || /football|soccer/i.test(x.desc)));
    const clubCands = cands.filter(x => x.clubs.includes(cidQ));
    let pick = clubCands[0] || (cands.length === 1 ? cands[0] : null);
    if (!pick) continue;
    let url = null;
    if (pick.p18) {
      url = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + pick.p18 + '?width=240';
      facesBU[f.name] = url; srcBU[f.name] = 'lastresort-P18:' + pick.q;
      console.log('LASTRESORT P18: ' + f.name + ' => ' + pick.lbl + ' ' + pick.q);
    } else {
      try {
        const u2 = 'https://es.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail&pithumbsize=240&redirects=1&format=json&titles=' + encodeURIComponent(pick.t);
        const j2 = await rawGet(u2);
        const pg = Object.values((j2.query || {}).pages || {})[0];
        if (pg && pg.thumbnail && pg.thumbnail.source) url = pg.thumbnail.source;
      } catch (e) {}
      await sleep(1200);
      if (url) {
        facesBU[f.name] = url; srcBU[f.name] = 'lastresort-es:' + pick.q;
        console.log('LASTRESORT es: ' + f.name + ' => ' + pick.lbl + ' ' + pick.q + ' (es: ' + pick.t + ')');
      }
    }
    if (url) {
      match[f.name] = { qid: pick.q, label: pick.lbl, src: 'lastresort', cid, en: null, de: null, es: pick.t, fr: null, it: null, p18: pick.p18 || null, curTitle: null, alts: [] };
      fs.writeFileSync(p.join(D, '_lg-match.json'), JSON.stringify(match, null, 1));
      fs.writeFileSync(facesFile, JSON.stringify(facesBU, null, 1));
      fs.writeFileSync(srcFile, JSON.stringify(srcBU, null, 1));
    }
  }
  console.log('--- apres es-wiki: ' + Object.keys(facesBU).length + ' faces (' + Math.round((Date.now() - t0) / 1000) + 's)');
  const rest = noFace.filter(f => !facesBU[f.name]);
  fs.writeFileSync(p.join(D, '_lg-noface3.json'), JSON.stringify(rest, null, 1));
  console.log('TOTAL faces LG: ' + Object.keys(facesBU).length + ' | reste: ' + rest.length);
  rest.forEach(f => console.log('  RESTE: ' + f.name + ' @' + f.cid));
})();
