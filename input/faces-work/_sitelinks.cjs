// Sitelinks multi-langues pour les joueurs sans visage en, puis pageimages par langue.
const fs = require('fs');
const https = require('https');
const p = require('path');
const D = __dirname;

const clubsJs = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/clubs.js', 'utf8');
const players = new Set();
for (const o of clubsJs.match(/\{id:"[a-z0-9]+"[\s\S]*?squad:"[^"]*"\}/g) || []) {
  const sqm = o.match(/squad:"([^"]*)"/);
  if (!sqm) continue;
  for (const s of sqm[1].split(';')) { const n0 = s.split('|')[0]; if (n0) players.add(n0); }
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

const needFr = []; // {name, title}
for (const [n, t] of resolved) {
  if (!players.has(n)) continue;
  if (thumbOf.get(t)) continue;
  if (p18Of.get(t)) continue;
  needFr.push({ name: n, title: t });
}
console.log('joueurs a chercher en autres langues: ' + needFr.length);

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
      if (r.statusCode !== 200) { r.resume(); return rej(new Error('HTTP ' + r.statusCode)); }
      let b = '';
      r.on('data', c => b += c);
      r.on('end', () => { try { res(JSON.parse(b)); } catch (e) { rej(e); } });
    }).on('error', rej);
  }).catch(e => {
    if (tries < 3) return new Promise(r => setTimeout(r, 2500)).then(() => rawGet(url, tries + 1));
    throw e;
  });
}
const artURI = t => 'https://en.wikipedia.org/wiki/' + encodeURIComponent(t.replace(/ /g, '_'));
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/_/g, ' ').trim();

(async () => {
  const t0 = Date.now();
  // 1) sitelinks de chaque item (via article en)
  const uniqTitles = [...new Set(needFr.map(x => x.title))];
  const titleToSitelinks = new Map(); // title -> {lang: pageTitle}
  const CH = 300;
  for (let i = 0; i < uniqTitles.length; i += CH) {
    const chunk = uniqTitles.slice(i, i + CH);
    const q = 'PREFIX schema: <http://schema.org/>\n'
      + 'SELECT ?enArt ?other ?name WHERE {\n'
      + '  VALUES ?enArt { ' + chunk.map(t => '<' + artURI(t) + '>').join(' ') + ' }\n'
      + '  ?enArt schema:about ?item .\n'
      + '  ?other schema:about ?item ; schema:name ?name .\n'
      + '  FILTER(?other != ?enArt)\n'
      + '}';
    let j = null;
    for (let t = 0; t < 4 && !j; t++) {
      try { j = await sparql(q); } catch (e) { console.log('err: ' + String(e.message).slice(0, 90)); await new Promise(r => setTimeout(r, 4000 * (t + 1))); }
    }
    if (!j) continue;
    for (const b of j.results.bindings) {
      const m = b.other.value.match(/^https:\/\/([a-z]+)\.wikipedia\.org\/wiki\/(.+)$/);
      if (!m) continue;
      const lang = m[1];
      if (!['fr', 'es', 'it', 'de', 'pt', 'nl', 'ru', 'pl', 'tr'].includes(lang)) continue;
      // retrouver le titre en d'origine via la map uri->title
      // (les bindings ne contiennent pas ?enArt selectionne — on indexe par item)
      const key = b.enArt.value;
      if (!titleToSitelinks.has(key)) titleToSitelinks.set(key, {});
      titleToSitelinks.get(key)[lang] = decodeURIComponent(m[2]).replace(/_/g, ' ');
    }
    console.log('sitelinks chunk ' + (i / CH) + ' (' + Math.round((Date.now() - t0) / 1000) + 's)');
  }
  // map uri -> enTitle pour relire
  const uriToTitle = new Map();
  for (const t of uniqTitles) uriToTitle.set(artURI(t), t);
  const sitelinks = new Map(); // enTitle -> {lang: pageTitle}
  for (const [uri, langs] of titleToSitelinks) {
    const t = uriToTitle.get(uri);
    if (t) sitelinks.set(t, langs);
  }
  fs.writeFileSync(p.join(D, '_sitelinks.json'), JSON.stringify([...sitelinks.entries()]));
  console.log('items avec sitelinks: ' + sitelinks.size);

  // 2) pageimages par langue (ordre de priorite)
  const LANGS = ['fr', 'es', 'it', 'de', 'pt', 'nl', 'tr', 'ru', 'pl'];
  const faces = {}; // name -> url
  let found = 0;
  const remaining = new Set(needFr.map(x => x.name));
  const nameByTitle = new Map();
  for (const x of needFr) { if (!nameByTitle.has(x.title)) nameByTitle.set(x.title, []); nameByTitle.get(x.title).push(x.name); }
  for (const lang of LANGS) {
    const titlesLang = [...sitelinks.values()].map(sl => sl[lang]).filter(Boolean);
    const uniqLangTitles = [...new Set(titlesLang)];
    console.log(lang + ': ' + uniqLangTitles.length + ' titres');
    const thumbLang = new Map();
    for (let i = 0; i < uniqLangTitles.length; i += 48) {
      const batch = uniqLangTitles.slice(i, i + 48);
      const url = 'https://' + lang + '.wikipedia.org/w/api.php?action=query&prop=pageimages&piprop=thumbnail&pithumbsize=240&redirects=1&format=json&titles=' + encodeURIComponent(batch.join('|'));
      try {
        const j = await rawGet(url);
        const q = (j && j.query) || {};
        const redir = {};
        (q.redirects || []).forEach(rd => { redir[norm(rd.to)] = rd.from; });
        Object.values(q.pages || {}).forEach(pg => {
          if (pg.thumbnail && pg.thumbnail.source) {
            const orig = redir[norm(pg.title)] || pg.title;
            thumbLang.set(orig, pg.thumbnail.source);
          }
        });
      } catch (e) { console.log('pageimages ' + lang + ' err: ' + e.message); }
      await new Promise(r => setTimeout(r, 150));
    }
    // attribuer
    for (const [t, sl] of sitelinks) {
      const pageTitle = sl[lang];
      if (!pageTitle) continue;
      const u = thumbLang.get(pageTitle);
      if (!u) continue;
      for (const n of (nameByTitle.get(t) || [])) {
        if (remaining.has(n)) { faces[n] = u.replace(/\?utm_[^"]*$/, ''); remaining.delete(n); found++; }
      }
    }
    console.log(lang + ': +' + found + ' cumul, restants=' + remaining.size + ' (' + Math.round((Date.now() - t0) / 1000) + 's)');
    if (!remaining.size) break;
  }
  fs.writeFileSync(p.join(D, 'wiki-faces-lang.json'), JSON.stringify(faces, null, 1));
  console.log('FACES MULTILANGUES: +' + found + ' en ' + Math.round((Date.now() - t0) / 1000) + 's');
})();
