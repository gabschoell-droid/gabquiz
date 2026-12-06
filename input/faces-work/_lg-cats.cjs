// _lg-cats.cjs — categories es-wiki "Futbolistas del X" (+ sous-categories par decennie) -> identites + photos.
const fs = require('fs');
const https = require('https');
const p = require('path');
const ROOT = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini';
const D = ROOT + '/input/faces-work';

const CLUB_ES = {
  rma: 'Real Madrid Club de Fútbol', bar: 'Fútbol Club Barcelona', atm: 'Club Atlético de Madrid', ath: 'Athletic Club',
  vil: 'Villarreal Club de Fútbol', bet: 'Real Betis Balompié', rso: 'Real Sociedad de Fútbol', val: 'Valencia Club de Fútbol',
  sev: 'Sevilla Fútbol Club', cel: 'Real Club Celta de Vigo', ray: 'Rayo Vallecano de Madrid', osa: 'Club Atlético Osasuna',
  rac: 'Real Racing Club de Santander', dep: 'Real Club Deportivo de La Coruña', mal: 'Málaga Club de Fútbol', get: 'Getafe Club de Fútbol',
  esp: 'Real Club Deportivo Espanyol', ala: 'Deportivo Alavés', lev: 'Levante Unión Deportiva', elc: 'Elche Club de Fútbol'
};
const CLUB_ALT = {
  rma: 'Real Madrid', bar: 'FC Barcelona', atm: 'Atlético de Madrid', vil: 'Villarreal CF', rso: 'Real Sociedad',
  val: 'Valencia CF', sev: 'Sevilla FC', cel: 'Celta de Vigo', ray: 'Rayo Vallecano', osa: 'CA Osasuna',
  rac: 'Racing de Santander', dep: 'Deportivo de La Coruña', mal: 'Málaga CF', get: 'Getafe CF',
  esp: 'RCD Espanyol', ala: 'Alavés', lev: 'Levante UD', elc: 'Elche CF'
};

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
const _logF = p.join(D, '_lg-cats.log');
try { fs.writeFileSync(_logF, 'start\n'); } catch (e) {}
const _clog = console.log.bind(console);
console.log = (...a) => { const s = a.join(' '); _clog(s); try { fs.appendFileSync(_logF, s + '\n'); } catch (e) {} };

(async () => {
  const t0 = Date.now();
  const P = 'PREFIX schema: <http://schema.org/>\nPREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>\nPREFIX wdt: <http://www.wikidata.org/prop/direct/>\n';

  const byClub = {};
  for (const f of rest) { if (facesBU[f.name]) continue; (byClub[f.cid] = byClub[f.cid] || []).push(f); }
  console.log('clubs: ' + Object.keys(byClub).map(c => c + ':' + byClub[c].length).join(', '));

  async function catMembers(cat, type) {
    let out = [], cont = null;
    for (let page = 0; page < 15; page++) {
      let u = 'https://es.wikipedia.org/w/api.php?action=query&list=categorymembers&cmtitle=' + encodeURIComponent(cat) + '&cmlimit=500&cmtype=' + type + '&format=json';
      if (cont) u += '&cmcontinue=' + encodeURIComponent(cont);
      const j = await rawGet(u);
      const q = j.query || {};
      out.push(...((q.categorymembers) || []).map(m => m.title));
      cont = (j.continue && j.continue.cmcontinue) || null;
      if (!cont) break;
      await sleep(1000);
    }
    return out;
  }

  for (const cid of Object.keys(byClub)) {
    const missing = byClub[cid].filter(f => !facesBU[f.name]);
    if (!missing.length) continue;
    // 1) trouver la/des categories "Futbolistas" via les categories de l'article du club
    let catNames = [];
    try {
      const j = await rawGet('https://es.wikipedia.org/w/api.php?action=query&prop=categories&cllimit=500&format=json&titles=' + encodeURIComponent(CLUB_ES[cid]));
      const pg = Object.values((j.query || {}).pages || {})[0];
      catNames = ((pg && pg.categories) || []).map(c => c.title).filter(t => /Futbolistas del|Futbolistas de la|Futbolistas de (?!la)/.test(t) && !/internacionales|Anexo/.test(t));
    } catch (e) { console.log('categories err ' + cid + ': ' + e.message); }
    await sleep(1200);
    if (!catNames.length) catNames = ['Categoría:Futbolistas del ' + CLUB_ES[cid], 'Categoría:Futbolistas del ' + (CLUB_ALT[cid] || '')].filter(c => !c.endsWith(' '));
    console.log(cid + ': categories -> ' + catNames.join(' | '));

    // 2) membres (pages) + sous-categories recentes
    let members = [];
    const tried = new Set();
    for (const cat of catNames) {
      if (tried.has(cat)) continue;
      tried.add(cat);
      try {
        const [pages, subs] = await Promise.all([catMembers(cat, 'page'), catMembers(cat, 'subcat')]);
        members.push(...pages.filter(t => !t.startsWith('Anexo:')));
        const recents = subs.filter(t => /años 20(1|2)/.test(t) || /Siglo XXI|S\. XXI/.test(t));
        console.log('  ' + cat + ': ' + pages.length + ' pages, ' + recents.length + ' sous-cats recentes');
        for (const sc of recents.slice(0, 6)) {
          const subPages = await catMembers(sc, 'page');
          members.push(...subPages.filter(t => !t.startsWith('Anexo:')));
          await sleep(1000);
        }
      } catch (e) { console.log('  cat err ' + cat + ': ' + e.message); }
      await sleep(1200);
    }
    members = [...new Set(members)];
    if (!members.length) { console.log('  aucun membre'); continue; }

    // 3) candidats par nom
    const candTitles = new Set();
    for (const f of missing) {
      const last = f.name.split(/[\s'\u2019-]+/).filter(Boolean).pop();
      for (const t of members) {
        if (norm(t).includes(norm(last))) candTitles.add(t);
      }
    }
    console.log('  ' + members.length + ' membres, ' + candTitles.size + ' candidats pour ' + missing.length + ' joueurs');
    if (!candTitles.size) continue;

    // 4) pageprops -> Q
    const titleQ = new Map();
    const arr = [...candTitles];
    for (let i = 0; i < arr.length; i += 50) {
      try {
        const j = await rawGet('https://es.wikipedia.org/w/api.php?action=query&prop=pageprops&ppprop=wikibase_item&redirects=1&format=json&titles=' + encodeURIComponent(arr.slice(i, i + 50).join('|')));
        const q = j.query || {};
        const redir = {};
        (q.redirects || []).forEach(rd => { redir[rd.to] = rd.from; });
        Object.values(q.pages || {}).forEach(pg => {
          const orig = redir[pg.title] || pg.title;
          const wbi = pg.pageprops && pg.pageprops.wikibase_item;
          if (wbi) { titleQ.set(pg.title, wbi); if (orig !== pg.title) titleQ.set(orig, wbi); }
        });
      } catch (e) { console.log('  pageprops err: ' + e.message); }
      await sleep(1200);
    }
    const qs = [...new Set([...titleQ.values()])];
    const info = new Map();
    for (let i = 0; i < qs.length; i += 80) {
      const chunk = qs.slice(i, i + 80);
      const q = P + 'SELECT ?item ?lbl ?desc ?p18 ?club ?es WHERE {\n'
        + ' VALUES ?item { ' + chunk.map(x => '<http://www.wikidata.org/entity/' + x + '>').join(' ') + ' }\n'
        + ' ?item rdfs:label ?lbl FILTER(LANG(?lbl)="en")\n'
        + ' OPTIONAL { ?item schema:description ?desc FILTER(LANG(?desc)="en") }\n'
        + ' OPTIONAL { ?item wdt:P18 ?p18 . }\n'
        + ' OPTIONAL { ?item wdt:P54 ?club . }\n'
        + ' OPTIONAL { ?a schema:about ?item ; schema:isPartOf <https://es.wikipedia.org/> ; schema:name ?es . }\n'
        + '}';
      const j = await sparqlRetry(q, cid + ' ' + i);
      if (j) for (const b of j.results.bindings) {
        const qid = b.item.value.split('/entity/')[1];
        if (!info.has(qid)) info.set(qid, { lbl: b.lbl.value, desc: b.desc ? b.desc.value : '', clubs: [], p18: b.p18 ? b.p18.value.split('/').pop() : null, es: b.es ? b.es.value : null });
        const inf = info.get(qid);
        if (b.club && !inf.clubs.includes(b.club.value)) inf.clubs.push(b.club.value);
      }
      await sleep(800);
    }
    const cidQ = 'http://www.wikidata.org/entity/' + ((clubData[cid] || {}).qid);

    // 5) matching par joueur + photo
    for (const f of missing) {
      if (facesBU[f.name]) continue;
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
      if (!pick) { console.log('  ' + f.name + ' @' + cid + ': pas de match (' + uniq.length + ' cands)'); continue; }
      let url = null, src = null;
      if (pick.inf.p18) { url = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + pick.inf.p18 + '?width=240'; src = 'cat-P18:' + pick.qid; }
      else {
        try {
          const j2 = await rawGet('https://es.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail&pithumbsize=240&redirects=1&format=json&titles=' + encodeURIComponent(pick.title));
          const pg = Object.values((j2.query || {}).pages || {})[0];
          if (pg && pg.thumbnail && pg.thumbnail.source) { url = pg.thumbnail.source; src = 'cat-es:' + pick.qid; }
        } catch (e) {}
        await sleep(1200);
      }
      if (url) {
        facesBU[f.name] = url;
        srcBU[f.name] = src;
        console.log('  CAT OK: ' + f.name + ' @' + cid + ' => ' + pick.inf.lbl + ' ' + pick.qid + ' [' + src + ']');
      } else {
        console.log('  CAT identite sans photo: ' + f.name + ' => ' + pick.inf.lbl + ' ' + pick.qid);
      }
      match[f.name] = { qid: pick.qid, label: pick.inf.lbl, src: 'cat' + (clubC[0] ? '-club' : ''), cid, en: null, de: null, es: pick.title, fr: null, it: null, p18: pick.inf.p18 || null, curTitle: null, alts: [] };
      fs.writeFileSync(p.join(D, '_lg-match.json'), JSON.stringify(match, null, 1));
      fs.writeFileSync(facesFile, JSON.stringify(facesBU, null, 1));
      fs.writeFileSync(srcFile, JSON.stringify(srcBU, null, 1));
    }
  }
  const restFinal = rest.filter(f => !facesBU[f.name]);
  fs.writeFileSync(p.join(D, '_lg-noface4.json'), JSON.stringify(restFinal, null, 1));
  console.log('TOTAL: ' + Object.keys(facesBU).length + ' faces | reste: ' + restFinal.length + ' (' + Math.round((Date.now() - t0) / 1000) + 's)');
  restFinal.forEach(f => console.log('  RESTE: ' + f.name + ' @' + f.cid));
})();
