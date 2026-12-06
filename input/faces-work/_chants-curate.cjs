// _chants-curate.cjs — filtre les candidats audio : ne garde les vrais chants/hymnes de supporters.
const fs = require('fs');
const p = require('path');
const D = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/input/faces-work';

const cand = JSON.parse(fs.readFileSync(p.join(D, '_chants-candidates.json'), 'utf8'));
const GOOD = /(chant|hymne|hymn|inno|himno|fangesang|fanchat|fanchant|anthem|cori|tifoser|aficionad|supporters|suporter|fanfond|skolion|fight song|pep song|march(ing)? band|stadium)/i;
const BAD = /(LL-Q|pronunciation|\.mid$|\.midi$|Fr-|De-|It-|Es-|En-|Pt-|Ig-|Cat-|Nl-|Sv-|No-|Da-|Fi-|Pl-|Ru-|Uk-|Ar-|Ja-|Zh-|Ko-|Hu-|Cs-|Sk-|Sl-|Sr-|Hr-|Ro-|Bg-|Tr-|He-|Fa-|national anthem|hymne national)/i;

const picks = {};
for (const [id, c] of Object.entries(cand)) {
  const good = (c.hits || []).filter(h => GOOD.test(h.t) && !BAD.test(h.t) && /\.(ogg|oga|wav|mp3|webm|opus|flac)$/i.test(h.t));
  if (good.length) picks[id] = { club: c.club, n: good.length, best: good.slice(0, 4).map(h => h.t) };
}
console.log(Object.keys(picks).length + ' clubs avec au moins un chant plausible :');
for (const [id, v] of Object.entries(picks)) {
  console.log(id + ' (' + v.club + ') :');
  v.best.forEach(t => console.log('   ' + t));
}
fs.writeFileSync(p.join(D, '_chants-picks.json'), JSON.stringify(picks, null, 1));
