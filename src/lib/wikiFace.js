// lib/wikiFace — vraies têtes des joueurs.
// 1) Titre d'article précalculé (data/wikiTitles.js) → vignette par lots de 48
//    via l'API MediaWiki (origin=* : CORS ok dans le navigateur).
// 2) Repli : si pas de titre précalculé, le navigateur cherche l'article
//    (list=search) puis récupère sa vignette.
// Cache permanent dans localStorage (titres + vignettes + nationalités).
import { WIKI_TITLES } from "../data/wikiTitles.js";
import { WIKI_FACES } from "../data/wikiFaces.js";
import { NAT_OF, REAL_FACES_NAT } from "../data/players.js";

const FACE_KEY = "paniniWikiFaces_v2";
const TITLE_KEY = "paniniWikiTitles_v2";
let faces = { ...WIKI_FACES }, titles = {};
try {
  // le build est la référence : le cache localStorage ne complète que les absents
  const cached = JSON.parse(localStorage.getItem(FACE_KEY) || "{}");
  for (const k in cached) { if (!Object.prototype.hasOwnProperty.call(faces, k)) faces[k] = cached[k]; }
} catch (e) { faces = { ...WIKI_FACES }; }
try { titles = JSON.parse(localStorage.getItem(TITLE_KEY) || "{}"); } catch (e) { titles = {}; }
let dirty = false;

const subs = new Map();
const qFaces = [], qSearch = new Set();
const queued = new Set();
let timer = null;

const norm = s => (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/_/g, " ").trim();

export function wikiTitleOf(name){
  if (WIKI_TITLES[name]) return WIKI_TITLES[name];
  const last = (name || "").split(" ").pop();
  if (WIKI_TITLES[last]) return WIKI_TITLES[last];
  if (Object.prototype.hasOwnProperty.call(titles, name)) return titles[name];
  return null;
}
export function getWikiFace(name){ return Object.prototype.hasOwnProperty.call(faces, name) ? faces[name] : null; }

function save(){
  if (!dirty) return;
  dirty = false;
  try {
    // ne pas re-persister les vignettes déjà intégrées au build
    const extra = {};
    for (const k in faces) if (faces[k] !== WIKI_FACES[k]) extra[k] = faces[k];
    localStorage.setItem(FACE_KEY, JSON.stringify(extra));
    localStorage.setItem(TITLE_KEY, JSON.stringify(titles));
  } catch (e) {}
}

export function requestWikiFace(name, cb){
  if (!name || typeof cb !== "function") return undefined;
  if (getWikiFace(name) !== null || faces[name] === null) { cb(faces[name]); return undefined; }
  if (!wikiTitleOf(name) && (titles[name] === null)) { cb(null); return undefined; }
  if (!subs.has(name)) subs.set(name, new Set());
  subs.get(name).add(cb);
  if (!queued.has(name)) { queued.add(name); qFaces.push(name); }
  if (!timer) timer = setTimeout(pump, 400);
  return () => { const s = subs.get(name); if (s) s.delete(cb); };
}

function notify(name, url){
  const s = subs.get(name);
  if (!s) return;
  s.forEach(cb => { try { cb(url); } catch (e) {} });
  subs.delete(name);
}

async function pump(){
  timer = null;
  // 1) ceux qui ont un titre → une requête groupée pageimages (max 48)
  const withTitles = [];
  while (qFaces.length && withTitles.length < 48) {
    const n = qFaces.shift();
    queued.delete(n);
    if (wikiTitleOf(n)) withTitles.push(n);
    else if (titles[n] === null) { faces[n] = null; dirty = true; notify(n, null); }
    else if (!qSearch.has(n)) { qSearch.add(n); withTitles.push(null); }
    else withTitles.push(null);
  }
  // reconstruire la file proprement
  const named = withTitles.filter(Boolean);
  if (named.length) await resolveFaces(named);
  // 2) ceux sans titre → recherche (max 4 par tick)
  const toSearch = [];
  for (const n of qSearch) { toSearch.push(n); if (toSearch.length >= 4) break; }
  if (toSearch.length) {
    await Promise.all(toSearch.map(n => resolveTitle(n)));
    // ceux qui ont maintenant un titre re-partent dans la file vignettes
    for (const n of toSearch) {
      qSearch.delete(n);
      if (titles[n]) { queued.add(n); qFaces.push(n); }
      else { faces[n] = null; dirty = true; notify(n, null); }
    }
  }
  dirty = true;
  save();
  if ((qFaces.length || qSearch.size) && !timer) timer = setTimeout(pump, 250);
}

async function resolveTitle(name){
  const u = "https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=" + encodeURIComponent(name + " footballer") + "&srnamespace=0&srlimit=5&format=json&origin=*";
  try {
    const r = await fetch(u);
    const j = await r.json();
    const res = (j.query && j.query.search) || [];
    const toks = name.split(/\s+/).filter(t => t.replace(/[^a-zà-ÿ]/gi, "").length > 1);
    let pick = null;
    for (const s of res) {
      if (/^list of|disambiguation/i.test(s.title || "")) continue;
      if (toks.length && toks.every(t => norm(s.title).includes(norm(t)))) { pick = s.title; break; }
    }
    titles[name] = pick;
  } catch (e) { titles[name] = titles[name] || null; }
}

async function resolveFaces(names){
  const uniq = [...new Set(names.map(n => wikiTitleOf(n)).filter(Boolean))];
  const url = "https://en.wikipedia.org/w/api.php?action=query&prop=pageimages%7Cextracts&piprop=thumbnail&pithumbsize=240&exintro=1&explaintext=1&exchars=300&redirects=1&format=json&origin=*&titles=" + encodeURIComponent(uniq.slice(0, 48).join("|"));
  const thumbByTitle = {}, extractByTitle = {};
  try {
    const r = await fetch(url);
    const j = await r.json();
    const q = (j && j.query) || {};
    const redir = {};
    (q.redirects || []).forEach(rd => { redir[norm(rd.to)] = norm(rd.from); });
    Object.values(q.pages || {}).forEach(p => {
      const key = redir[norm(p.title)] || norm(p.title);
      if (p.thumbnail && p.thumbnail.source) thumbByTitle[key] = p.thumbnail.source;
      if (p.extract) extractByTitle[key] = p.extract;
    });
  } catch (e) {
    names.forEach(n => { queued.add(n); qFaces.push(n); notify(n, null); });
    return;
  }
  names.forEach(n => {
    const k = norm(wikiTitleOf(n));
    const thumb = thumbByTitle[k] || null;
    faces[n] = thumb;
    const ex = extractByTitle[k];
    if (ex && !NAT_OF[n]) {
      const flag = natFromExtract(ex);
      if (flag) REAL_FACES_NAT[n] = flag;
    }
    notify(n, thumb);
  });
}

// Nationalité : extrait intro Wikipédia ("is a French footballer...") → drapeau.
const ADJ_FLAG = {
  "english":"🏴󠁧󠁢󠁥󠁮󠁧󠁿","scottish":"🏴󠁧󠁢󠁳󠁣󠁴󠁿","welsh":"🏴󠁧󠁢󠁷󠁬󠁳󠁿","irish":"🇮🇪","northern irish":"🇬🇧","french":"🇫🇷","spanish":"🇪🇸","catalan":"🇪🇸","portuguese":"🇵🇹","italian":"🇮🇹","german":"🇩🇪","dutch":"🇳🇱","belgian":"🇧🇪","swiss":"🇨🇭","austrian":"🇦🇹","danish":"🇩🇰","swedish":"🇸🇪","norwegian":"🇳🇴","finnish":"🇫🇮","icelandic":"🇮🇸","polish":"🇵🇱","czech":"🇨🇿","slovak":"🇸🇰","slovenian":"🇸🇮","croatian":"🇭🇷","serbian":"🇷🇸","bosnian":"🇧🇦","montenegrin":"🇲🇪","albanian":"🇦🇱","kosovar":"🇽🇰","kosovan":"🇽🇰","macedonian":"🇲🇰","greek":"🇬🇷","turkish":"🇹🇷","russian":"🇷🇺","ukrainian":"🇺🇦","georgian":"🇬🇪","armenian":"🇦🇲","israeli":"🇮🇱","hungarian":"🇭🇺","romanian":"🇷🇴","bulgarian":"🇧🇬","estonian":"🇪🇪","luxembourgish":"🇱🇺","mexican":"🇲🇽","american":"🇺🇸","canadian":"🇨🇦","brazilian":"🇧🇷","argentine":"🇦🇷","uruguayan":"🇺🇾","colombian":"🇨🇴","ecuadorian":"🇪🇨","peruvian":"🇵🇪","chilean":"🇨🇱","venezuelan":"🇻🇪","paraguayan":"🇵🇾","bolivian":"🇧🇴","moroccan":"🇲🇦","algerian":"🇩🇿","tunisian":"🇹🇳","egyptian":"🇪🇬","senegalese":"🇸🇳","malian":"🇲🇱","guinean":"🇬🇳","ivorian":"🇨🇮","ghanaian":"🇬🇭","nigerian":"🇳🇬","cameroonian":"🇨🇲","congolese":"🇨🇩","gabonese":"🇬🇦","beninese":"🇧🇯","togolese":"🇹🇬","burkinabe":"🇧🇫","japanese":"🇯🇵","south korean":"🇰🇷","australian":"🇦🇺","new zealander":"🇳🇿","jamaican":"🇯🇲","cape verdean":"🇨🇻","angolan":"🇦🇴","mozambican":"🇲🇿","south african":"🇿🇦","zimbabwean":"🇿🇼","zambian":"🇿🇲","surinamese":"🇸🇷","sierra leonean":"🇸🇱"
};
const ADJ_RE = /is an? ([a-zà-ÿ'’\- ]{3,32}?) (?:professional |former professional |association |soccer )?footballer/i;
function natFromExtract(ex){
  const m = ex.match(ADJ_RE);
  if (!m) return null;
  const adj = m[1].toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().replace(/\s+/g, " ");
  return ADJ_FLAG[adj] || null;
}
