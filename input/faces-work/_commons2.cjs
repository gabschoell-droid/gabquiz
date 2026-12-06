// _commons2.cjs — categories Commons des CLUBS -> fichiers nommes d'apres le joueur (prenom+nom).
const fs = require('fs');
const https = require('https');
const p = require('path');
const D = __dirname;

const CLUB_ART = JSON.parse(fs.readFileSync(p.join(D, '_clubart.json'), 'utf8'));
const clubsJs = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/clubs.js', 'utf8');
const players = new Map(); // name -> club FR
for (const o of clubsJs.match(/\{id:"[a-z0-9]+"[\s\S]*?squad:"[^"]*"\}/g) || []) {
  const idm = o.match(/id:"([a-z0-9]+)"/), clm = o.match(/club:"([^"]+)"/), sqm = o.match(/squad:"([^"]*)"/);
  if (!idm || !sqm || !clm || idm[1] === 'ico') continue;
  for (const s of sqm[1].split(';')) { const n0 = s.split('|')[0]; if (n0 && !players.has(n0)) players.set(n0, { cid: idm[1], club: clm[1] }); }
}
const resolved = new Map();
for (const f of fs.readdirSync(D)) {
  if (f.startsWith('titles-') && f.endsWith('.json')) {
    for (const x of JSON.parse(fs.readFileSync(p.join(D, f), 'utf8'))) {
      if (x.title && x.status !== 'error') resolved.set(x.name, x.title);
    }
  }
}
for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync(p.join(D, 'overrides.json'), 'utf8')))) resolved.set(k, v);
const thumbOf = new Map(JSON.parse(fs.readFileSync(p.join(D, '_thumbs.json'), 'utf8')));
const p18Of = new Map(JSON.parse(fs.readFileSync(p.join(D, '_p18.json'), 'utf8')));
const prevLang = JSON.parse(fs.readFileSync(p.join(D, 'wiki-faces-lang.json'), 'utf8'));
const faceOv = JSON.parse(fs.readFileSync(p.join(D, 'wiki-faces-override.json'), 'utf8'));

const need = []; // {name, cid, fullName}
for (const [n, t] of resolved) {
  const info = players.get(n);
  if (!info || prevLang[n] || faceOv[n]) continue;
  if (thumbOf.get(t) || p18Of.get(t)) continue;
  need.push({ name: n, cid: info.cid, fullName: t });
}
console.log('joueurs sans visage: ' + need.length);
// groupes par club
const byClub = new Map();
for (const x of need) { if (!byClub.has(x.cid)) byClub.set(x.cid, []); byClub.get(x.cid).push(x); }
console.log('clubs concernes: ' + byClub.size);

function sparql(query) {
  return new Promise((res, rej) => {
    const body = 'query=' + encodeURIComponent(query);
    const req = https.request({
      hostname: 'query.wikidata.org', path: '/sparql?format=json', method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Accept': 'application/sparql-results+json', 'User-Agent': 'album-panini-faces/1.0 (personal local research script)' }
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
function rawGet(url, tries) {
  tries = tries || 0;
  return new Promise((res, rej) => {
    https.get(url, { headers: { 'User-Agent': 'album-panini-faces/1.0 (personal local research script)' } }, r => {
      if (r.statusCode === 429) { r.resume(); return rej(Object.assign(new Error('429'), { r429: true })); }
      if (r.statusCode !== 200) { r.resume(); return rej(new Error('HTTP ' + r.statusCode)); }
      let b = '';
      r.on('data', c => b += c);
      r.on('end', () => { try { res(JSON.parse(b)); } catch (e) { rej(e); } });
    }).on('error', rej);
  }).catch(e => {
    if (e.r429 && tries < 3) return new Promise(r => setTimeout(r, 60000)).then(() => rawGet(url, tries + 1));
    if (!e.r429 && tries < 2) return new Promise(r => setTimeout(r, 3000)).then(() => rawGet(url, tries + 1));
    throw e;
  });
}
const artURI = t => 'https://en.wikipedia.org/wiki/' + encodeURIComponent(t.replace(/ /g, '_'));
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');

(async () => {
  const t0 = Date.now();
  // 1) categories commons des clubs (via P373 + sitelinks Category:)
  const clubIds = [...byClub.keys()].filter(cid => CLUB_ART[cid]);
  const catOfClub = new Map();
  const CH = 40;
  for (let i = 0; i < clubIds.length; i += CH) {
    const chunk = clubIds.slice(i, i + CH);
    const q = 'PREFIX schema: <http://schema.org/>\nPREFIX wdt: <http://www.wikidata.org/prop/direct/>\n'
      + 'SELECT ?enArt ?cat WHERE {\n'
      + '  VALUES ?enArt { ' + chunk.map(cid => '<' + artURI(CLUB_ART[cid]) + '>').join(' ') + ' }\n'
      + '  ?enArt schema:about ?item .\n'
      + '  { ?item wdt:P373 ?cat }\n'
      + '  UNION\n'
      + '  { ?catArt schema:about ?item . FILTER(STRSTARTS(STR(?catArt), "https://commons.wikimedia.org/wiki/Category:")) BIND(REPLACE(STR(?catArt), "https://commons.wikimedia.org/wiki/Category:", "") AS ?cat) }\n'
      + '}';
    let j = null;
    for (let t = 0; t < 4 && !j; t++) {
      try { j = await sparql(q); } catch (e) { console.log('err: ' + String(e.message).slice(0, 80)); await new Promise(r => setTimeout(r, 5000 * (t + 1))); }
    }
    if (!j) continue;
    for (const b of j.results.bindings) {
      if (!b.cat) continue;
      const m = b.enArt.value.match(/en\.wikipedia\.org\/wiki\/(.+)$/);
      if (!m) continue;
      for (const cid of chunk) {
        if (encodeURIComponent(CLUB_ART[cid].replace(/ /g, '_')) === decodeURIComponent(m[1]).replace(/ /g, '_') || CLUB_ART[cid].replace(/ /g, '_') === decodeURIComponent(m[1])) {
          const cat = decodeURIComponent(b.cat.value.replace(/_/g, ' ')).replace(/Category:/g, '');
          if (!catOfClub.has(cid)) catOfClub.set(cid, new Set());
          catOfClub.get(cid).add(cat);
        }
      }
    }
  }
  console.log('clubs avec categorie commons: ' + catOfClub.size + ' / ' + clubIds.length + ' (' + Math.round((Date.now() - t0) / 1000) + 's)');

  // 2) fichiers par categorie club -> matcher nom complet
  const out = {};
  let found = 0;
  let done = 0;
  for (const [cid, cats] of catOfClub) {
    done++;
    const squad = byClub.get(cid);
    if (!squad || !squad.length) continue;
    let files = null;
    for (const cat of cats) {
      const base = 'https://commons.wikimedia.org/w/api.php?action=query&list=categorymembers&cmtitle=' + encodeURIComponent('Category:' + cat.replace(/ /g, '_')) + '&cmtype=file&cmlimit=500&format=json';
      let cont = '', list = [];
      for (let pg = 0; pg < 3; pg++) {
        try {
          const j = await rawGet(base + (cont ? '&cmcontinue=' + encodeURIComponent(cont) : ''));
          list.push(...((j.query && j.query.categorymembers) || []));
          cont = (j.continue && j.continue.cmcontinue) || '';
          if (!cont) break;
        } catch (e) { console.log('cat ' + cat + ' ECHEC: ' + e.message); break; }
        await new Promise(r => setTimeout(r, 300));
      }
      if (list.length > (files || []).length) files = list;
      await new Promise(r => setTimeout(r, 300));
    }
    if (!files || !files.length) { continue; }
    for (const pl of squad) {
      const toks = pl.fullName.split(/\s/);
      const first = norm(toks[0]), last = norm(toks[toks.length - 1]);
      if (!first || !last || first.length < 3 || last.length < 3) continue;
      const full = first + last;
      let pick = null, alt = null;
      for (const f of files) {
        const ft = norm(f.title || '');
        if (!/\.(jpe?g|png)$/i.test(f.title || '')) continue;
        if (ft.includes(full)) { pick = f.title; break; }
        if (ft.includes(last) && ft.includes(first.slice(0, 4))) alt = alt || f.title;
      }
      const use = pick || alt;
      if (use && !prevLang[pl.name]) {
        const fname = use.replace(/^File:/, '');
        prevLang[pl.name] = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(fname) + '?width=240';
        found++;
      }
    }
    fs.writeFileSync(p.join(D, 'wiki-faces-lang.json'), JSON.stringify(prevLang, null, 1));
    if (done % 20 === 0) console.log('clubs ' + done + '/' + catOfClub.size + ' +' + found + ' (' + Math.round((Date.now() - t0) / 1000) + 's)');
  }
  fs.writeFileSync(p.join(D, 'wiki-faces-lang.json'), JSON.stringify(prevLang, null, 1));
  console.log('COMMONS CLUBS: +' + found + ' en ' + Math.round((Date.now() - t0) / 1000) + 's');
})();
