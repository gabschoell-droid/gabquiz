// Résolveur titres Wikipédia — API MediaWiki dosée (anti-429), avec reprise.
const fs = require('fs');
const https = require('https');
const p = require('path');
const D = __dirname;

// --- 1) joueurs uniques + club ---
const clubsJs = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/clubs.js', 'utf8');
const players = new Map(); // name -> club
for (const o of clubsJs.match(/\{id:"[a-z0-9]+"[\s\S]*?squad:"[^"]*"\}/g) || []) {
  const clm = o.match(/club:"([^"]+)"/), sqm = o.match(/squad:"([^"]*)"/);
  if (!clm || !sqm) continue;
  for (const s of sqm[1].split(';')) {
    const n0 = s.split('|')[0];
    if (n0 && !players.has(n0)) players.set(n0, clm[1]);
  }
}
console.log('joueurs uniques: ' + players.size);

// --- 2) titres déjà résolus (fichiers d'hier + overrides + fast précédents) ---
const resolved = new Map();
for (const f of fs.readdirSync(D)) {
  if (f.startsWith('titles-') && f.endsWith('.json')) {
    for (const x of JSON.parse(fs.readFileSync(p.join(D, f), 'utf8'))) {
      if (x.title && x.status !== 'error') resolved.set(x.name, x.title);
    }
  }
}
for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync(p.join(D, 'overrides.json'), 'utf8')))) resolved.set(k, v);
console.log('titres déjà résolus: ' + resolved.size);

// --- 3) file d'attente : tout ce qui n'a pas un titre fiable ---
const fastFile = p.join(D, 'titles-fast.json');
const skip = new Set(); // vrais nomatch déjà établis (recherche réellement exécutée)
if (fs.existsSync(fastFile)) {
  for (const x of JSON.parse(fs.readFileSync(fastFile, 'utf8'))) {
    if (x.title) resolved.set(x.name, x.title);
    else if (x.status === 'nomatch') skip.add(x.name);
  }
}
const todo = [...players.keys()].filter(n => !resolved.has(n) && !skip.has(n));
console.log('à résoudre: ' + todo.length);

// --- 4) API dosée ---
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/_/g, ' ').trim();
const UA = { 'User-Agent': 'album-panini-faces/1.0 (local research script)' };

let gate = Promise.resolve();   // file séquentielle de départs
let cooldownUntil = 0;          // pause globale après 429
const MIN_INTERVAL = 350;       // ~3 req/s max
let lastStart = 0;
async function gateGet(url) {
  const job = gate.then(async () => {
    const wait = Math.max(0, cooldownUntil - Date.now());
    if (wait) await new Promise(r => setTimeout(r, wait));
    let gap = MIN_INTERVAL - (Date.now() - lastStart);
    if (gap > 0) await new Promise(r => setTimeout(r, gap));
    lastStart = Date.now();
  });
  gate = job.catch(() => {});
  await job;
  return rawGet(url);
}
function rawGet(url) {
  return new Promise((res, rej) => {
    https.get(url, { headers: UA }, r => {
      if (r.statusCode === 429) { r.resume(); return rej(Object.assign(new Error('HTTP 429'), { r429: true })); }
      if (r.statusCode !== 200) { r.resume(); return rej(new Error('HTTP ' + r.statusCode)); }
      let b = '';
      r.on('data', c => b += c);
      r.on('end', () => { try { res(JSON.parse(b)); } catch (e) { rej(e); } });
    }).on('error', rej);
  });
}
async function getJSON(url, tries) {
  tries = tries || 0;
  try { return await gateGet(url); }
  catch (e) {
    if (e.r429) {
      cooldownUntil = Math.max(cooldownUntil, Date.now() + 25000);
      console.log('429 -> pause 25s');
    } else if (tries >= 2) throw e;
    await new Promise(r => setTimeout(r, 1500 * (tries + 1)));
    return getJSON(url, tries + 1);
  }
}
async function search(name, hint) {
  const url = 'https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch='
    + encodeURIComponent(name + ' ' + hint + ' footballer') + '&srnamespace=0&srlimit=8&format=json';
  const j = await getJSON(url);
  return (j.query && j.query.search) || [];
}
function pickTitle(name, results) {
  const toks = name.split(/\s+/).filter(t => t.replace(/[^a-zà-ÿ]/gi, '').length > 1);
  for (const s of results) {
    if (/^list of|disambiguation|\(disambiguation\)/i.test(s.title || '')) continue;
    if (s.wordcount < 80) continue;
    if (toks.length && toks.every(t => norm(s.title).includes(norm(t)))) return s.title;
  }
  return null;
}
async function resolveOne(name) {
  let title = pickTitle(name, await search(name, players.get(name) || ''));
  if (!title) title = pickTitle(name, await search(name, ''));
  return { name, title, status: title ? 'ok' : 'nomatch' };
}

// --- 5) exécution ---
const CONC = 4;
(async () => {
  const out = [];
  let i = 0, ok = 0, nomatch = 0, err = 0;
  const t0 = Date.now();
  async function worker() {
    while (i < todo.length) {
      const name = todo[i++];
      let rec;
      try { rec = await resolveOne(name); }
      catch (e) { rec = { name, title: null, status: 'error', err: String(e.message || e) }; }
      out.push(rec);
      if (rec.title) { resolved.set(name, rec.title); ok++; }
      else if (rec.status === 'nomatch') { nomatch++; skip.add(name); }
      else err++;
      if (out.length % 25 === 0) {
        console.log('[' + out.length + '/' + todo.length + '] ok=' + ok + ' nomatch=' + nomatch + ' err=' + err + ' (' + Math.round((Date.now() - t0) / 1000) + 's)');
        fs.writeFileSync(fastFile, JSON.stringify(out));
      }
    }
  }
  await Promise.all(Array.from({ length: CONC }, worker));
  fs.writeFileSync(fastFile, JSON.stringify(out));
  console.log('TERMINE: ' + out.length + ' traités, ok=' + ok + ' nomatch=' + nomatch + ' err=' + err + ', en ' + Math.round((Date.now() - t0) / 1000) + 's');
})();
