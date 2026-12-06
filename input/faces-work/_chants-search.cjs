// _chants-search.cjs — cherche sur Commons des fichiers AUDIO (chants/hymnes) pour chaque club du jeu.
const fs = require('fs');
const https = require('https');
const p = require('path');
const ROOT = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini';
const D = ROOT + '/input/faces-work';

const clubsJs = fs.readFileSync(ROOT + '/src/data/clubs.js', 'utf8');
const clubs = [];
for (const o of clubsJs.match(/\{id:"[a-z0-9]+"[\s\S]*?squad:"[^"]*"\}/g) || []) {
  const id = (o.match(/id:"([a-z0-9]+)"/) || [])[1];
  const lg = (o.match(/lg:"([A-Z0-9]+)"/) || [])[1];
  const club = (o.match(/club:"([^"]+)"/) || [])[1];
  if (!id || id === 'ico' || !club) continue;
  if (!['PL', 'SA', 'BU', 'LL', 'L1'].includes(lg)) continue;
  clubs.push({ id, lg, club });
}
console.log(clubs.length + ' clubs a chercher');

// noms de recherche locaux (les vrais noms dans la langue du pays)
const LOCAL = {
  // PL
  ars: ['Arsenal'], mci: ['Manchester City'], liv: ['Liverpool', 'You\'ll Never Walk Alone'], che: ['Chelsea'], mun: ['Manchester United'],
  tot: ['Tottenham Hotspur'], new: ['Newcastle United'], avl: ['Aston Villa'], bha: ['Brighton & Hove Albion', 'Brighton'],
  cov: ['Coventry City'], cry: ['Crystal Palace'], eve: ['Everton'], ful: ['Fulham'], bre: ['Brentford'],
  nfo: ['Nottingham Forest'], bou: ['Bournemouth'], ips: ['Ipswich Town'], lee: ['Leeds United'], sun: ['Sunderland'], hul: ['Hull City'],
  // SA
  int: ['Inter Milano', 'Internazionale'], mi: ['AC Milan', 'Milan'], juv: ['Juventus'], nap: ['Napoli'], ata: ['Atalanta'],
  rom: ['AS Roma', 'Roma'], laz: ['Lazio'], fio: ['Fiorentina'], bol: ['Bologna'], tor: ['Torino'],
  udi: ['Udinese'], gen: ['Genoa'], cag: ['Cagliari'], com: ['Como'], par: ['Parma'],
  lec: ['Lecce'], sas: ['Sassuolo'], ven: ['Venezia'], fro: ['Frosinone'], mza: ['Monza'],
  // BU
  bay: ['Bayern München', 'Bayern'], lev2: ['Bayer Leverkusen'], bvb: ['Borussia Dortmund'], rbl: ['RB Leipzig'],
  sge: ['Eintracht Frankfurt'], vfb: ['VfB Stuttgart'], scf: ['SC Freiburg'], m05: ['Mainz 05', 'Mainz'], svw: ['Werder Bremen'],
  tsg: ['Hoffenheim'], fcu: ['Union Berlin'], fca: ['Augsburg'], bmg: ['Mönchengladbach', 'Gladbach'], hsv: ['Hamburger SV', 'Hamburg'],
  koe: ['1. FC Köln', 'Köln'], elv: ['Elversberg'], s04: ['Schalke 04', 'Schalke'], scp: ['Paderborn'],
  // LL
  rma: ['Real Madrid'], bar: ['FC Barcelona', 'Barcelona'], atm: ['Atlético de Madrid'], ath: ['Athletic Club', 'Bilbao'],
  vil: ['Villarreal'], bet: ['Real Betis'], rso: ['Real Sociedad'], val: ['Valencia'], sev: ['Sevilla'],
  cel: ['Celta de Vigo', 'Celta'], ray: ['Rayo Vallecano'], osa: ['Osasuna'], rac: ['Racing Santander', 'Racing de Santander'],
  dep: ['Deportivo', 'Deportivo de La Coruña'], mal: ['Málaga'], get: ['Getafe'], esp: ['Espanyol'],
  ala: ['Alavés'], lev: ['Levante'], elc: ['Elche'],
  // L1
  psg: ['Paris Saint-Germain', 'PSG'], om: ['Olympique de Marseille', 'Marseille'], asm: ['AS Monaco', 'Monaco'],
  lyo: ['Olympique lyonnais', 'Lyon'], losc: ['LOSC Lille', 'Lille'], nic: ['OGC Nice', 'Nice'], rcl: ['RC Lens', 'Lens'],
  ras: ['Strasbourg', 'RC Strasbourg'], tfc: ['Toulouse FC', 'Toulouse'], sb29: ['Stade brestois', 'Brest'],
  hac: ['Le Havre'], aja: ['AJ Auxerre', 'Auxerre'], sco: ['Angers SCO', 'Angers'], fcl: ['FC Lorient', 'Lorient'],
  pfc: ['Paris FC'], srfc: ['Stade rennais', 'Rennes'], tro: ['Troyes AC', 'Troyes'], lem: ['Le Mans FC', 'Le Mans']
};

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
const sleep = ms => new Promise(r => setTimeout(r, ms));
const _logF = p.join(D, '_chants-search.log');
try { fs.writeFileSync(_logF, 'start\n'); } catch (e) {}
const _clog = console.log.bind(console);
console.log = (...a) => { const s = a.join(' '); _clog(s); try { fs.appendFileSync(_logF, s + '\n'); } catch (e) {} };

(async () => {
  const results = {};
  let n = 0;
  for (const c of clubs) {
    const names = LOCAL[c.id] || [c.club];
    const hits = [];
    for (const nm of names) {
      try {
        const j = await rawGet('https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch='
          + encodeURIComponent(nm + ' filetype:audio')
          + '&srnamespace=6&srlimit=25&format=json');
        const res = (j.query && j.query.search) || [];
        res.forEach(s => {
          if (!hits.some(h => h.t === s.title)) hits.push({ t: s.title, s: (s.snippet || '').replace(/<[^>]+>/g, '').slice(0, 140) });
        });
      } catch (e) { console.log('err ' + c.id + ' "' + nm + '": ' + e.message); }
      await sleep(1600);
    }
    // filtre : que des fichiers audio avec extension audio
    const audio = hits.filter(h => /\.(ogg|oga|wav|mp3|webm|opus|midi|mid|flac)$/i.test(h.t));
    if (audio.length) results[c.id] = { club: c.club, lg: c.lg, hits: audio.slice(0, 12) };
    n++;
    console.log('[' + n + '/' + clubs.length + '] ' + c.id + ' (' + c.club + ') : ' + audio.length + ' candidats audio' + (audio.length ? ' — ' + audio[0].t : ''));
    fs.writeFileSync(p.join(D, '_chants-candidates.json'), JSON.stringify(results, null, 1));
  }
  console.log('FAIT : ' + Object.keys(results).length + ' clubs avec des candidats');
})();
