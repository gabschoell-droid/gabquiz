// _sitelinks3.cjs — sitelinks ETENDUS (30 langues) pour les joueurs sans visage + pageimages par langue, dosé.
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
const langFile = p.join(D, 'wiki-faces-lang.json');
const prevLang = fs.existsSync(langFile) ? JSON.parse(fs.readFileSync(langFile, 'utf8')) : {};

const need = [];
for (const [n, t] of resolved) {
  if (!players.has(n) || prevLang[n]) continue;
  if (thumbOf.get(t) || p18Of.get(t)) continue;
  need.push({ name: n, title: t });
}
console.log('joueurs sans visage: ' + need.length);

const LANGS = ['da','sv','no','nb','fi','cs','sk','hu','ro','sr','hr','bs','sh','bg','uk','ca','eu','gl','ar','ja','ko','vi','id','zh','et','lv','lt','sl','is','fa','th','hy','ka','az','kk','ms','hy'];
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
    if (e.r429 && tries < 4) return new Promise(r => setTimeout(r, 60000)).then(() => rawGet(url, tries + 1));
    if (!e.r429 && tries < 2) return new Promise(r => setTimeout(r, 3000)).then(() => rawGet(url, tries + 1));
    throw e;
  });
}
const artURI = t => 'https://en.wikipedia.org/wiki/' + encodeURIComponent(t.replace(/ /g, '_'));
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/_/g, ' ').trim();

(async () => {
  const t0 = Date.now();
  const uniqTitles = [...new Set(need.map(x => x.title))];
  console.log('titres sans visage: ' + uniqTitles.length);
  const uriToTitle = new Map();
  for (const t of uniqTitles) uriToTitle.set(artURI(t), t);
  const sitelinks = new Map(); // enTitle -> {lang: title}
  const CH = 300;
  for (let i = 0; i < uniqTitles.length; i += CH) {
    const chunk = uniqTitles.slice(i, i + CH);
    const q = 'PREFIX schema: <http://schema.org/>\n'
      + 'SELECT ?enArt ?other ?name WHERE {\n'
      + '  VALUES ?enArt { ' + chunk.map(t => '<' + artURI(t) + '>').join(' ') + ' }\n'
      + '  ?enArt schema:about ?item .\n'
      + '  ?other schema:about ?item ; schema:name ?name .\n'
      + '  FILTER(STRSTARTS(STR(?other), "https://") )\n'
      + '}';
    let j = null;
    for (let t = 0; t < 4 && !j; t++) {
      try { j = await sparql(q); } catch (e) { console.log('sitelinks err: ' + String(e.message).slice(0, 90)); await new Promise(r => setTimeout(r, 5000 * (t + 1))); }
    }
    if (!j) continue;
    for (const b of j.results.bindings) {
      const m = b.other.value.match(/^https:\/\/([a-z]+)\.wikipedia\.org\/wiki\/(.+)$/);
      if (!m) continue;
      if (!LANGS.includes(m[1])) continue;
      const t = uriToTitle.get(b.enArt.value);
      if (!t) continue;
      if (!sitelinks.has(t)) sitelinks.set(t, {});
      sitelinks.get(t)[m[1]] = decodeURIComponent(m[2]).replace(/_/g, ' ');
    }
    console.log('sitelinks chunk ' + (i / CH) + ' (' + Math.round((Date.now() - t0) / 1000) + 's)');
  }
  fs.writeFileSync(p.join(D, '_sitelinks3.json'), JSON.stringify([...sitelinks.entries()]));
  console.log('items avec sitelinks (nouvelles langues): ' + sitelinks.size);

  const nameByTitle = new Map();
  for (const x of need) { if (!nameByTitle.has(x.title)) nameByTitle.set(x.title, []); nameByTitle.get(x.title).push(x.name); }
  const remaining = new Set(need.map(x => x.name));
  let found = 0;
  for (const lang of LANGS) {
    const titles = [];
    for (const [t, sl] of sitelinks) if (sl[lang]) titles.push(sl[lang]);
    const uniq = [...new Set(titles)];
    if (!uniq.length) continue;
    console.log(lang + ': ' + uniq.length + ' titres');
    const thumbLang = new Map();
    for (let i = 0; i < uniq.length; i += 48) {
      const batch = uniq.slice(i, i + 48);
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
      } catch (e) { console.log('  batch ECHEC: ' + e.message); }
      await new Promise(r => setTimeout(r, 1200));
    }
    for (const [t, sl] of sitelinks) {
      const u = thumbLang.get(sl[lang]);
      if (!u) continue;
      for (const n of nameByTitle.get(t) || []) {
        if (remaining.has(n)) { prevLang[n] = u.replace(/\?utm_[^"]*$/, ''); remaining.delete(n); found++; }
      }
    }
    fs.writeFileSync(langFile, JSON.stringify(prevLang, null, 1));
    console.log(lang + ' termine, +' + found + ' cumul, restants=' + remaining.size + ' (' + Math.round((Date.now() - t0) / 1000) + 's)');
    if (!remaining.size) break;
  }
  console.log('SITELINKS3: +' + found + ' en ' + Math.round((Date.now() - t0) / 1000) + 's');
})();
