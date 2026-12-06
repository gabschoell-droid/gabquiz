// _dl-audio.cjs — télécharge les chants/hymnes originaux Wikimedia dans public/audio/.
const fs = require('fs');
const https = require('http').request ? require('https') : null;
const p = require('path');
const ROOT = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini';
const OUT = ROOT + '/public/audio';
try { fs.mkdirSync(OUT, { recursive: true }); } catch (e) {}

const FILES = [
  ['crowd.wav', 'https://upload.wikimedia.org/wikipedia/commons/6/6e/Arrowhead_Stadium_crowd_noise.wav'],
  ['fcu-eisern-union.webm', 'https://upload.wikimedia.org/wikipedia/commons/a/a7/EisernUnion.webm'],
  ['frosinone.ogg', 'https://upload.wikimedia.org/wikipedia/commons/a/a3/Dai_Frosinone_Vinci_con_la_forza_del_Leone.ogg'],
  ['strasbourg-connemara.ogg', 'https://upload.wikimedia.org/wikipedia/commons/3/32/Les_lacs_du_Connemara_-_Peuple%2C_uni%2C_fid%C3%A8le_-_Chant_des_supporters_du_RC_Strasbourg.ogg'],
  ['strasbourg-leve-toi.ogg', 'https://upload.wikimedia.org/wikipedia/commons/2/22/L%C3%A8ve-toi_si_t%27es_Strasbourgeois_-_Chant_des_supporters_du_RC_Strasbourg.ogg'],
  ['strasbourg-vive-le-vent.ogg', 'https://upload.wikimedia.org/wikipedia/commons/5/56/Chants_des_supporters_du_RCS_sur_l%27air_de_Vive_le_vent_-_Supporters_du_RC_Strasbourg.ogg'],
  ['westham-bubbles.ogg', 'https://upload.wikimedia.org/wikipedia/commons/e/e1/Ben_Selvin_-_I%27m_Forever_Blowing_Bubbles.ogg'],
  ['tottenham-saints.ogg', 'https://upload.wikimedia.org/wikipedia/commons/0/06/When_the_Saints_Go_Marching_In.ogg'],
  ['manutd-battle-hymn.ogg', 'https://upload.wikimedia.org/wikipedia/commons/b/be/%22The_Battle_Hymn_of_the_Republic%22_US_Air_Force_Band.ogg'],
  ['ipswich-old-mcdonald.ogg', 'https://upload.wikimedia.org/wikipedia/commons/7/71/Old_McDonald_Had_a_Farm.ogg'],
  ['sunderland-prokofiev.ogg', 'https://upload.wikimedia.org/wikipedia/commons/5/5d/Prokofiev-75-6-Montaigus-et-Capulets-part.ogg'],
  ['bay-hymne.ogg', 'https://upload.wikimedia.org/wikipedia/commons/1/19/F%C3%BCr_Bayern_%28Bayernhymne%29.ogg'],
  ['bar-himne.ogg', 'https://upload.wikimedia.org/wikipedia/commons/7/74/Acapella_Himne_F.C._Barcelona.ogg'],
  ['rom-scudetto.ogg', 'https://upload.wikimedia.org/wikipedia/commons/8/85/AS_Roma_Formazione_Campione_d%27Italia_00-01.ogg'],
  ['che-fans.webm', 'https://upload.wikimedia.org/wikipedia/commons/e/eb/Chelsea_fans_chanting_at_Tottenham_stadium.webm'],
  ['udi-inno-friuli.ogg', 'https://upload.wikimedia.org/wikipedia/commons/1/1c/INNO_DEL_FRIULI_-_Incuintri_al_doman.ogg'],
  ['mil-noonelikesus.ogg', 'https://upload.wikimedia.org/wikipedia/commons/0/07/Noonelikesus.ogg'],
  ['strasbourg-merci.ogg', 'https://upload.wikimedia.org/wikipedia/commons/c/ce/Score_Strasbourg-PSG_%28RCSA-Paris_Saint_Germain%29_Racing_2_-_Paris_0_MERCI_-_DE_RIEN.ogg'],
  ['fcu-chantunion.webm', 'https://upload.wikimedia.org/wikipedia/commons/c/ca/Chantunion.webm']
];

function dl(url, dest, tries) {
  tries = tries || 0;
  return new Promise((res, rej) => {
    const req = https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36' } }, r => {
      if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) {
        r.resume();
        return res(dl(r.headers.location, dest, tries));
      }
      if (r.statusCode !== 200) { r.resume(); return rej(new Error('HTTP ' + r.statusCode)); }
      const len = parseInt(r.headers['content-length'] || '0', 10);
      let got = 0;
      const ws = fs.createWriteStream(dest);
      r.on('data', c => { got += c.length; });
      r.on('end', () => { ws.end(); res({ size: got, len: len }); });
      r.pipe(ws);
    });
    req.setTimeout(120000, () => { req.destroy(new Error('timeout')); });
    req.on('error', rej);
  }).catch(e => {
    if (tries < 2) return new Promise(r => setTimeout(r, 4000)).then(() => dl(url, dest, tries + 1));
    throw e;
  });
}

(async () => {
  for (const [name, url] of FILES) {
    const dest = p.join(OUT, name);
    if (fs.existsSync(dest) && fs.statSync(dest).size > 10000) { console.log(name + ' : déjà là (' + Math.round(fs.statSync(dest).size / 1024) + ' Ko)'); continue; }
    let ok = false;
    for (let t = 0; t < 99 && !ok; t++) {
      try {
        const r = await dl(url, dest);
        console.log(name + ' : ' + Math.round(r.size / 1024) + ' Ko téléchargés');
        ok = true;
      } catch (e) {
        console.log(name + ' : essai ' + (t + 1) + ' échoué (' + e.message + ') — attente 60s');
        if (fs.existsSync(dest)) try { fs.unlinkSync(dest); } catch (e2) {}
        await new Promise(r => setTimeout(r, 300000));
      }
    }
    if (!ok) console.log(name + ' : ABANDONNÉ');
    await new Promise(r => setTimeout(r, 30000));
  }
  console.log('fini');
})();
