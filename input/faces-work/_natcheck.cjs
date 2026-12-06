// Verification systematique : nationalite NAT_OF (jeu) vs P27 Wikidata de l'article resolu.
const fs = require('fs');
const https = require('https');
const p = require('path');
const D = __dirname;

// 1) NAT_OF depuis players.js (paires "name":"flag")
const pl = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/players.js', 'utf8');
const NAT = {};
const flagStart = /^[\u{1F1E6}-\u{1F1FF}\u{1F3F4}\u{1F3C6}]/u;
let m;
const pairRe = /"((?:[^"\\]|\\.){1,40})":"([^"]+)"/g;
while ((m = pairRe.exec(pl))) {
  const key = m[1], val = m[2];
  if (flagStart.test(val)) NAT[key] = val;
}

// 2) flag -> pays attendus (noms en)
const FR2EN = { "France":"France","Espagne":"Spain","Italie":"Italy","Allemagne":"Germany","Angleterre":"England","Écosse":"Scotland","Brésil":"Brazil","Argentine":"Argentina","Pays-Bas":"Netherlands","Portugal":"Portugal","Belgique":"Belgium","Norvège":"Norway","Suède":"Sweden","Danemark":"Denmark","Suisse":"Switzerland","Autriche":"Austria","Croatie":"Croatia","Serbie":"Serbia","Bosnie":"Bosnia and Herzegovina","Pologne":"Poland","Tchéquie":"Czech Republic","Hongrie":"Hungary","Grèce":"Greece","Turquie":"Turkey","Albanie":"Albania","Roumanie":"Romania","Monténégro":"Montenegro","Bulgarie":"Bulgaria","Ukraine":"Ukraine","Arménie":"Armenia","Géorgie":"Georgia","Israël":"Israel","Mexique":"Mexico","Colombie":"Colombia","Équateur":"Ecuador","Pérou":"Peru","Chili":"Chile","Uruguay":"Uruguay","Maroc":"Morocco","Algérie":"Algeria","Tunisie":"Tunisia","Sénégal":"Senegal","Côte d'Ivoire":"Ivory Coast","Ghana":"Ghana","Nigéria":"Nigeria","Cameroun":"Cameroon","RD Congo":"Democratic Republic of the Congo","Mali":"Mali","Burkina Faso":"Burkina Faso","Kenya":"Kenya","Angola":"Angola","Égypte":"Egypt","Japon":"Japan","Corée du Sud":"South Korea","États-Unis":"United States","Canada":"Canada","Russie":"Russia","Kosovo":"Kosovo","Guinée":"Guinea","Finlande":"Finland","Ouzbékistan":"Uzbekistan","Slovaquie":"Slovakia","Bénin":"Benin","Togo":"Togo","Venezuela":"Venezuela","Guinée-Bissau":"Guinea-Bissau","Gambie":"Gambia","Paraguay":"Paraguay","Jamaïque":"Jamaica","Nouvelle-Zélande":"New Zealand","Mozambique":"Mozambique","Haïti":"Haiti","Mauritanie":"Mauritania","Islande":"Iceland","Luxembourg":"Luxembourg","Australie":"Australia","Irlande":"Republic of Ireland","Irlande du Nord":"Northern Ireland","Pays de Galles":"Wales","Slovénie":"Slovenia","Kazakhstan":"Kazakhstan","Costa Rica":"Costa Rica","Comores":"Comoros","Thaïlande":"Thailand","République centrafricaine":"Central African Republic","Indonésie":"Indonesia","Burundi":"Burundi","Tanzanie":"Tanzania","Jordanie":"Jordan","Philippines":"Philippines","Estonie":"Estonia","Cap-Vert":"Cape Verde","Gabon":"Gabon","Guadeloupe":"France","Macédoine du Nord":"North Macedonia","Malaisie":"Malaysia","Niger":"Niger","Suriname":"Suriname","Zambie":"Zambia","Guinée équatoriale":"Equatorial Guinea","République dominicaine":"Dominican Republic","Congo":"Republic of the Congo" };
// NAT_OF_NAME : flag -> nom FR (extrait de players.js)
const NAT_OF_NAME = {};
const nnBlock = pl.slice(pl.indexOf('export const NAT_OF_NAME'), pl.indexOf('export const NAT_OF_NAME') + 30000);
let mm;
const nnPair = /"([^"]+)":"([^"]+)"/g;
while ((mm = nnPair.exec(nnBlock))) {
  if (flagStart.test(mm[1])) NAT_OF_NAME[mm[1]] = mm[2];
}
console.log('NAT extraites: ' + Object.keys(NAT).length + ' ; NAT_OF_NAME: ' + Object.keys(NAT_OF_NAME).length);

// pays attendus par flag (+ alias UK)
const expectedByFlag = {};
for (const [flag, frName] of Object.entries(NAT_OF_NAME)) {
  const en = FR2EN[frName];
  if (!en) { continue; }
  expectedByFlag[flag] = [en];
}
const UK = ['United Kingdom'];
function expectedFor(flag) {
  const base = expectedByFlag[flag] || [];
  const set = [...base];
  if (['England','Scotland','Wales','Northern Ireland'].includes(base[0])) set.push(...UK);
  if (flag === '🇬🇧') set.push('Northern Ireland','United Kingdom');
  if (flag === '🇷🇺') set.push('Soviet Union','Russian Empire');
  if (flag === '🇷🇸') set.push('Yugoslavia','Serbia and Montenegro');
  if (flag === '🇭🇷') set.push('Yugoslavia');
  if (flag === '🇺🇦') set.push('Soviet Union');
  if (flag === '🇨🇿' || flag === '🇸🇰') set.push('Czechoslovakia');
  if (flag === '🇩🇪') set.push('West Germany','East Germany');
  return set;
}

// 3) joueurs du jeu avec NAT + titre
const clubsJs = fs.readFileSync('C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/data/clubs.js', 'utf8');
const players = new Map(); // name -> {club, nat}
for (const o of clubsJs.match(/\{id:"[a-z0-9]+"[\s\S]*?squad:"[^"]*"\}/g) || []) {
  const clm = o.match(/club:"([^"]+)"/), sqm = o.match(/squad:"([^"]*)"/);
  if (!clm || !sqm) continue;
  for (const s of sqm[1].split(';')) {
    const n0 = s.split('|')[0];
    if (n0 && !players.has(n0)) players.set(n0, { club: clm[1], nat: NAT[n0] || null });
  }
}
const titles = JSON.parse(fs.readFileSync(p.join(D, 'wiki-titles-merged.json'), 'utf8'));
const check = [];
for (const [n, info] of players) {
  if (!titles[n] || !info.nat) continue;
  const exp = expectedFor(info.nat);
  if (!exp.length) continue;
  check.push({ name: n, club: info.club, nat: info.nat, exp, title: titles[n] });
}
console.log('joueurs verifiables: ' + check.length);

// 4) SPARQL : pays P27 par article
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
const artURI = t => 'https://en.wikipedia.org/wiki/' + encodeURIComponent(t.replace(/ /g, '_'));

(async () => {
  const uniqTitles = [...new Set(check.map(x => x.title))];
  console.log('titres a verifier: ' + uniqTitles.length);
  const uriToTitle = new Map();
  for (const t of uniqTitles) uriToTitle.set(artURI(t), t);
  const countries = new Map(); // title -> Set(en country)
  const CH = 250;
  const t0 = Date.now();
  for (let i = 0; i < uniqTitles.length; i += CH) {
    const chunk = uniqTitles.slice(i, i + CH);
    const q = 'PREFIX schema: <http://schema.org/>\nPREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>\nPREFIX p: <http://www.wikidata.org/prop/>\nPREFIX ps: <http://www.wikidata.org/prop/statement/>\nPREFIX wdt: <http://www.wikidata.org/prop/direct/>\n'
      + 'SELECT ?art ?country WHERE {\n'
      + '  VALUES ?art { ' + chunk.map(t => '<' + artURI(t) + '>').join(' ') + ' }\n'
      + '  ?art schema:about ?item .\n'
      + '  { ?item wdt:P27 ?c . ?c rdfs:label ?country FILTER(LANG(?country)="en") }\n'
      + '  UNION\n'
      + '  { ?item p:P54 ?stm . ?stm ps:P54 ?team . ?team wdt:P31 <http://www.wikidata.org/entity/Q6979571> . ?team wdt:P17 ?c2 . ?c2 rdfs:label ?country FILTER(LANG(?country)="en") }\n'
      + '}';
    let j = null;
    for (let t = 0; t < 4 && !j; t++) {
      try { j = await sparql(q); } catch (e) { console.log('err: ' + e.message); await new Promise(r => setTimeout(r, 5000 * (t + 1))); }
    }
    if (!j) { console.log('ECHEC chunk ' + i); continue; }
    for (const b of j.results.bindings) {
      const t = uriToTitle.get(b.art.value);
      if (!t) continue;
      if (!countries.has(t)) countries.set(t, new Set());
      countries.get(t).add(b.country.value);
    }
    console.log('chunk ' + (i / CH) + ' (' + Math.round((Date.now() - t0) / 1000) + 's)');
  }
  // 5) comparaison
  const suspects = [];
  for (const x of check) {
    const cs = countries.get(x.title);
    if (!cs) continue; // pas de P27 connu — ignore
    const okNat = [...cs].some(c => x.exp.some(e => c.toLowerCase() === e.toLowerCase() || c.toLowerCase().includes(e.toLowerCase()) || e.toLowerCase().includes(c.toLowerCase())));
    if (!okNat) suspects.push({ name: x.name, club: x.club, nat: x.nat, expected: x.exp, actual: [...cs].slice(0, 3).join('/'), title: x.title });
  }
  fs.writeFileSync(p.join(D, '_nat-suspects.json'), JSON.stringify(suspects, null, 1));
  console.log('SUSPECTS NATIONALITE: ' + suspects.length);
  suspects.forEach(s => console.log(s.name + ' @' + s.club + ' nat=' + s.nat + ' attendu=' + s.expected.join('|') + ' article=' + s.actual + ' titre=' + s.title));
})();
