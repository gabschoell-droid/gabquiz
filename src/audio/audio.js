// audio/audio — extrait du mono-fichier App.jsx (refacto module), code inchangé
import { R, ri } from "../lib/rng.js";

export let AC=null;
export function actx(){ if(!AC){ try{ AC=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} } if(AC&&AC.state==="suspended"){ try{ AC.resume(); }catch(e){} } return AC; }
export let MASTER_IN=null;
export let MUTED=false;
export let VOL=1;
export function setMuted(m){ MUTED=!!m; try{ if(AC&&MASTER_IN){ MASTER_IN.gain.value=MUTED?0:1.7*VOL; } }catch(e){} try{ (window.__paniniAudios||[]).forEach(function(a){ try{ a.volume=MUTED?0:Math.min(1,(a.__vol==null?0.8:a.__vol)*VOL); }catch(e2){} }); }catch(e){} }
export function setMasterVol(v){ VOL=v; try{ if(AC&&MASTER_IN){ MASTER_IN.gain.value=MUTED?0:1.7*VOL; } }catch(e){} try{ (window.__paniniAudios||[]).forEach(function(a){ try{ a.volume=MUTED?0:Math.min(1,(a.__vol==null?0.8:a.__vol)*VOL); }catch(e2){} }); }catch(e){} }
export function out(c){
  try{ if(!MASTER_IN){ const comp=c.createDynamicsCompressor(); comp.threshold.value=-16; comp.knee.value=22; comp.ratio.value=4; comp.attack.value=0.004; comp.release.value=0.16; const g=c.createGain(); g.gain.value=MUTED?0:1.7; g.connect(comp); comp.connect(c.destination); MASTER_IN=g; } return MASTER_IN; }catch(e){ return c.destination; }
}
if(typeof window!=="undefined"&&!window.__paniniAudioUnlock){ window.__paniniAudioUnlock=1; ["pointerdown","keydown","touchstart"].forEach(ev=>{ try{ document.addEventListener(ev,()=>{ try{ if(AC&&AC.state==="suspended") AC.resume(); }catch(e){} try{ (window.__paniniAudios||[]).forEach(function(x){ if(x.__want&&x.paused){ try{ x.play().catch(function(){}); }catch(e){} } }); }catch(e){} },{passive:true}); }catch(e){} }); }
export const REAL_CROWD_URL="https://upload.wikimedia.org/wikipedia/commons/6/6e/Arrowhead_Stadium_crowd_noise.wav";
// fichiers locaux (public/audio/) — prioritaires des que presents, sinon repli sur le flux distant
export const LOCAL_AUDIO={
  "https://upload.wikimedia.org/wikipedia/commons/6/6e/Arrowhead_Stadium_crowd_noise.wav":"/audio/crowd.wav",
  "https://upload.wikimedia.org/wikipedia/commons/a/a7/EisernUnion.webm":"/audio/fcu-eisern-union.webm",
  "https://upload.wikimedia.org/wikipedia/commons/a/a3/Dai_Frosinone_Vinci_con_la_forza_del_Leone.ogg":"/audio/frosinone.ogg",
  "https://upload.wikimedia.org/wikipedia/commons/3/32/Les_lacs_du_Connemara_-_Peuple%2C_uni%2C_fid%C3%A8le_-_Chant_des_supporters_du_RC_Strasbourg.ogg":"/audio/strasbourg-connemara.ogg",
  "https://upload.wikimedia.org/wikipedia/commons/2/22/L%C3%A8ve-toi_si_t%27es_Strasbourgeois_-_Chant_des_supporters_du_RC_Strasbourg.ogg":"/audio/strasbourg-leve-toi.ogg",
  "https://upload.wikimedia.org/wikipedia/commons/5/56/Chants_des_supporters_du_RCS_sur_l%27air_de_Vive_le_vent_-_Supporters_du_RC_Strasbourg.ogg":"/audio/strasbourg-vive-le-vent.ogg",
  "https://upload.wikimedia.org/wikipedia/commons/e/e1/Ben_Selvin_-_I%27m_Forever_Blowing_Bubbles.ogg":"/audio/westham-bubbles.ogg",
  "https://upload.wikimedia.org/wikipedia/commons/0/06/When_the_Saints_Go_Marching_In.ogg":"/audio/tottenham-saints.ogg",
  "https://upload.wikimedia.org/wikipedia/commons/b/be/%22The_Battle_Hymn_of_the_Republic%22_US_Air_Force_Band.ogg":"/audio/manutd-battle-hymn.ogg",
  "https://upload.wikimedia.org/wikipedia/commons/7/71/Old_McDonald_Had_a_Farm.ogg":"/audio/ipswich-old-mcdonald.ogg",
  "https://upload.wikimedia.org/wikipedia/commons/5/5d/Prokofiev-75-6-Montaigus-et-Capulets-part.ogg":"/audio/sunderland-prokofiev.ogg",
  "https://upload.wikimedia.org/wikipedia/commons/c/ca/Chantunion.webm":"/audio/fcu-chantunion.webm",
  "https://upload.wikimedia.org/wikipedia/commons/c/ce/Score_Strasbourg-PSG_%28RCSA-Paris_Saint_Germain%29_Racing_2_-_Paris_0_MERCI_-_DE_RIEN.ogg":"/audio/strasbourg-merci.ogg",
  "https://upload.wikimedia.org/wikipedia/commons/1/19/F%C3%BCr_Bayern_%28Bayernhymne%29.ogg":"/audio/bay-hymne.ogg",
  "https://upload.wikimedia.org/wikipedia/commons/7/74/Acapella_Himne_F.C._Barcelona.ogg":"/audio/bar-himne.ogg",
  "https://upload.wikimedia.org/wikipedia/commons/8/85/AS_Roma_Formazione_Campione_d%27Italia_00-01.ogg":"/audio/rom-scudetto.ogg",
  "https://upload.wikimedia.org/wikipedia/commons/e/eb/Chelsea_fans_chanting_at_Tottenham_stadium.webm":"/audio/che-fans.webm",
  "https://upload.wikimedia.org/wikipedia/commons/1/1c/INNO_DEL_FRIULI_-_Incuintri_al_doman.ogg":"/audio/udi-inno-friuli.ogg",
  "https://upload.wikimedia.org/wikipedia/commons/0/07/Noonelikesus.ogg":"/audio/mil-noonelikesus.ogg"
};
export const REAL_CHANT={
  fcu:["https://upload.wikimedia.org/wikipedia/commons/a/a7/EisernUnion.webm","https://upload.wikimedia.org/wikipedia/commons/c/ca/Chantunion.webm"],
  fro:"https://upload.wikimedia.org/wikipedia/commons/a/a3/Dai_Frosinone_Vinci_con_la_forza_del_Leone.ogg",
  ras:["https://upload.wikimedia.org/wikipedia/commons/3/32/Les_lacs_du_Connemara_-_Peuple%2C_uni%2C_fid%C3%A8le_-_Chant_des_supporters_du_RC_Strasbourg.ogg",
       "https://upload.wikimedia.org/wikipedia/commons/2/22/L%C3%A8ve-toi_si_t%27es_Strasbourgeois_-_Chant_des_supporters_du_RC_Strasbourg.ogg",
       "https://upload.wikimedia.org/wikipedia/commons/5/56/Chants_des_supporters_du_RCS_sur_l%27air_de_Vive_le_vent_-_Supporters_du_RC_Strasbourg.ogg",
       "https://upload.wikimedia.org/wikipedia/commons/c/ce/Score_Strasbourg-PSG_%28RCSA-Paris_Saint_Germain%29_Racing_2_-_Paris_0_MERCI_-_DE_RIEN.ogg"],
  whu:"https://upload.wikimedia.org/wikipedia/commons/e/e1/Ben_Selvin_-_I%27m_Forever_Blowing_Bubbles.ogg",
  tot:"https://upload.wikimedia.org/wikipedia/commons/0/06/When_the_Saints_Go_Marching_In.ogg",
  mun:"https://upload.wikimedia.org/wikipedia/commons/b/be/%22The_Battle_Hymn_of_the_Republic%22_US_Air_Force_Band.ogg",
  ips:"https://upload.wikimedia.org/wikipedia/commons/7/71/Old_McDonald_Had_a_Farm.ogg",
  sun:"https://upload.wikimedia.org/wikipedia/commons/5/5d/Prokofiev-75-6-Montaigus-et-Capulets-part.ogg",
  bay:"https://upload.wikimedia.org/wikipedia/commons/1/19/F%C3%BCr_Bayern_%28Bayernhymne%29.ogg",
  bar:"https://upload.wikimedia.org/wikipedia/commons/7/74/Acapella_Himne_F.C._Barcelona.ogg",
  rom:"https://upload.wikimedia.org/wikipedia/commons/8/85/AS_Roma_Formazione_Campione_d%27Italia_00-01.ogg",
  che:"https://upload.wikimedia.org/wikipedia/commons/e/eb/Chelsea_fans_chanting_at_Tottenham_stadium.webm",
  udi:"https://upload.wikimedia.org/wikipedia/commons/1/1c/INNO_DEL_FRIULI_-_Incuintri_al_doman.ogg",
  mil:"https://upload.wikimedia.org/wikipedia/commons/0/07/Noonelikesus.ogg"
};
if(typeof window!=="undefined"){ try{ window.__paniniAudios=[]; }catch(e){} }
/* ===== 📦 PRECHARGEMENT BLOB : les sons longs sont entièrement mis en mémoire avant lecture
   (fini le streaming saccadé). Priorité au fichier local public/audio/, sinon téléchargement
   du flux distant une fois pour toutes, sinon lecture en streaming classique. ===== */
const AUDIO_READY={};  // url distante -> blob/objectURL prêt à jouer instantanément
const AUDIO_JOBS={};   // url distante -> Promise<string|null>
function blobJob(url){
  if(!AUDIO_JOBS[url]){
    const lu=LOCAL_AUDIO[url];
    const local=lu?fetch(lu).then(function(r){ if(!r.ok) throw new Error("local absent"); return r.blob(); }).then(function(b){ return URL.createObjectURL(b); }):Promise.reject(new Error("pas de local"));
    AUDIO_JOBS[url]=local.catch(function(){ return fetch(url).then(function(r2){ if(!r2.ok) return null; return r2.blob(); }).then(function(b2){ return b2?URL.createObjectURL(b2):null; }).catch(function(){ return null; }); });
    AUDIO_JOBS[url].then(function(o){ if(o) AUDIO_READY[url]=o; }).catch(function(){});
  }
  return AUDIO_JOBS[url];
}
export function preloadAudio(){
  /* Plus de préchargement massif au lancement : la foule est 100 % synthétique
     et les chants réels sont chauffés à la carte via warmChant() dès l'affichage du prochain match. */
}
export function mkAudio(url,loop,vol){
  try{ const a=new Audio(AUDIO_READY[url]||url); a.loop=!!loop; a.__vol=(vol==null?0.8:vol); a.volume=MUTED?0:Math.min(1,a.__vol*VOL); a.__want=1; a.preload="auto";
    try{ (window.__paniniAudios=window.__paniniAudios||[]).push(a); }catch(e){}
    a.play().catch(function(){});
    if(!AUDIO_READY[url]&&/^https?:/.test(url)){
      blobJob(url).then(function(o){ if(o&&a.__want&&a.src!==o){ const t=a.currentTime||0; try{ a.src=o; a.loop=!!loop; a.play().catch(function(){}); if(loop&&a.duration) a.currentTime=t%a.duration; }catch(e){} } }).catch(function(){});
    }
    return a;
  }catch(e){ return null; }
}
export function killAudio(a){ if(!a) return; try{ a.__want=0; a.pause(); a.currentTime=0; }catch(e){} try{ const i=(window.__paniniAudios||[]).indexOf(a); if(i>=0) window.__paniniAudios.splice(i,1); }catch(e){} }
export function tone(f,t,d,type,vol,slide){ const c=actx(); if(!c) return; try{ const o=c.createOscillator(),g=c.createGain(); o.type=type||"sine"; o.frequency.setValueAtTime(Math.max(20,f),c.currentTime+t); if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(20,slide),c.currentTime+t+d); g.gain.setValueAtTime(0.0001,c.currentTime+t); g.gain.exponentialRampToValueAtTime(vol||0.15,c.currentTime+t+0.02); g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+t+d); o.connect(g); g.connect(out(c)); o.start(c.currentTime+t); o.stop(c.currentTime+t+d+0.05); }catch(e){} }
export function sfxPack(){ tone(180,0,.18,"triangle",.22,420); tone(420,.14,.3,"triangle",.18,900); tone(900,.32,.5,"sine",.12,1800); tone(60,0,.5,"sine",.18,120); }
export function sfxRarity(k){ if(k==="gold"||k==="icon"){ for(let i=0;i<10;i++) tone(150+i*16,i*0.12,.35,"sawtooth",.05); tone(90,0,1.7,"sine",.12,55); tone(50,.5,1.3,"sine",.1,42); } else if(k==="silver"){ for(let i=0;i<6;i++) tone(320+i*45,i*0.09,.22,"triangle",.07); } else { for(let i=0;i<4;i++) tone(280+i*35,i*0.1,.18,"triangle",.06); } }
export function sfxHeart(){ tone(58,0,.11,"sine",.3); tone(46,.16,.13,"sine",.22); }
export function sfxCurtain(){ tone(1200,0,.5,"sawtooth",.07,180); tone(300,.05,.5,"triangle",.1,80); tone(70,.2,.6,"sine",.2,40); }
export function sfxStep(k){ tone(k==="icon"?660:520,0,.1,"square",.06); tone(k==="icon"?1320:1040,.05,.12,"sine",.05); }
export function sfxReveal(k){ const b=k==="icon"?523:k==="gold"?440:349; tone(b,0,.45,"sawtooth",.13); tone(b*2,.05,.55,"sine",.1); tone(b*3,.1,.7,"triangle",.07); tone(b*1.5,.15,.8,"sine",.06); }
export function noiseBuf(c,d){ const b=c.createBuffer(1,Math.floor(c.sampleRate*d),c.sampleRate); const dt=b.getChannelData(0); for(let i=0;i<dt.length;i++) dt[i]=R()*2-1; return b; }
export function whistle(t0,long){
  const c=actx(); if(!c) return; try{ const d=long?0.75:0.3;
    const o=c.createOscillator(); o.type="square"; o.frequency.value=2280;
    const o2=c.createOscillator(); o2.type="square"; o2.frequency.value=2530; const g2=c.createGain(); g2.gain.value=0.45;
    const air=c.createBufferSource(); air.buffer=noiseBuf(c,d+0.05); const af=c.createBiquadFilter(); af.type="bandpass"; af.Q.value=1.2; af.frequency.value=3400; const ag2=c.createGain(); ag2.gain.value=0.11;
    const g=c.createGain(); g.gain.setValueAtTime(0.0001,c.currentTime+t0); g.gain.exponentialRampToValueAtTime(0.3,c.currentTime+t0+0.02); g.gain.setValueAtTime(0.3,c.currentTime+t0+d-0.06); g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+t0+d);
    const am=c.createOscillator(); am.frequency.value=42; const ag=c.createGain(); ag.gain.value=0.14; am.connect(ag); ag.connect(g.gain);
    const f=c.createBiquadFilter(); f.type="bandpass"; f.Q.value=6; f.frequency.value=2280;
    o.connect(f); o2.connect(g2); g2.connect(f); air.connect(af); af.connect(ag2); ag2.connect(g); f.connect(g); g.connect(out(c));
    o.start(c.currentTime+t0); o.stop(c.currentTime+t0+d); am.start(c.currentTime+t0); am.stop(c.currentTime+t0+d);
  }catch(e){}
}
export function threeWhistles(){ whistle(0); whistle(0.45); whistle(0.95,true); }
export function crowdAmbient(){
  /* Foule 100 % synthétique : aucun téléchargement, aucun décodage lourd — ne ralentit plus l'horloge du match. */
  return crowdAmbientSyn();
}
export function crowdAmbientSyn(){
  const c=actx(); if(!c) return null;
  try{
    const master=c.createGain(); master.gain.value=0.10; master.connect(out(c));
    const src=c.createBufferSource(); src.buffer=noiseBuf(c,10); src.loop=true;
    const f1=c.createBiquadFilter(); f1.type="lowpass"; f1.frequency.value=380; f1.Q.value=0.4;
    const g1=c.createGain(); g1.gain.value=0.7;
    const f2=c.createBiquadFilter(); f2.type="bandpass"; f2.Q.value=2.2; f2.frequency.value=800;
    const g2=c.createGain(); g2.gain.value=0.18;
    src.connect(f1); f1.connect(g1); g1.connect(master);
    src.connect(f2); f2.connect(g2); g2.connect(master);
    src.start();
    const l1=c.createOscillator(); l1.frequency.value=0.043; const lg1=c.createGain(); lg1.gain.value=0.035; l1.connect(lg1); lg1.connect(master.gain); l1.start();
    const l2=c.createOscillator(); l2.frequency.value=0.117; const lg2=c.createGain(); lg2.gain.value=0.022; l2.connect(lg2); lg2.connect(g2.gain); l2.start();
    let alive=true, tm=null;
    const sched=()=>{ if(!alive) return; tm=setTimeout(()=>{ if(!alive) return;
      const r=R();
      try{
      if(r<0.24){
          const n=6+ri(5);
          for(let i=0;i<n;i++){ const cl=c.createBufferSource(); cl.buffer=noiseBuf(c,0.06); const cf=c.createBiquadFilter(); cf.type="bandpass"; cf.Q.value=1.4; cf.frequency.value=1100+R()*600; const cg=c.createGain(); cg.gain.setValueAtTime(0.10+R()*0.05,c.currentTime); cg.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+0.06); cl.connect(cf); cf.connect(cg); cg.connect(master); cl.start(); cl.stop(c.currentTime+0.07); } }
        else if(r<0.42){
          const f0=95+R()*50;
          for(let i=0;i<3;i++){ const o=c.createOscillator(); o.type="sine"; o.frequency.setValueAtTime(f0*2.2,c.currentTime+i*0.22); o.frequency.exponentialRampToValueAtTime(f0,c.currentTime+i*0.22+0.1); const g=c.createGain(); g.gain.setValueAtTime(0.22,c.currentTime+i*0.22); g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+i*0.22+0.16); o.connect(g); g.connect(master); o.start(c.currentTime+i*0.22); o.stop(c.currentTime+i*0.22+0.18); } }
        else if(r<0.60){
          for(let i=0;i<4;i++){ const o=c.createOscillator(); o.type="sawtooth"; o.frequency.setValueAtTime(170+R()*80,c.currentTime+i*0.28); const bf=c.createBiquadFilter(); bf.type="bandpass"; bf.Q.value=3; bf.frequency.value=800+R()*300; const g=c.createGain(); g.gain.setValueAtTime(0.0001,c.currentTime+i*0.28); g.gain.exponentialRampToValueAtTime(0.07,c.currentTime+i*0.28+0.03); g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+i*0.28+0.2); o.connect(bf); bf.connect(g); g.connect(master); o.start(c.currentTime+i*0.28); o.stop(c.currentTime+i*0.28+0.22); } }
        else if(r<0.72){
          const o=c.createOscillator(); o.type="square"; o.frequency.value=2100+R()*300; const wf=c.createBiquadFilter(); wf.type="bandpass"; wf.Q.value=8; wf.frequency.value=2200; const g=c.createGain(); g.gain.setValueAtTime(0.0001,c.currentTime); g.gain.exponentialRampToValueAtTime(0.035,c.currentTime+0.05); g.gain.setValueAtTime(0.035,c.currentTime+0.5); g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+0.7); const am=c.createOscillator(); am.frequency.value=38; const ag=c.createGain(); ag.gain.value=0.012; am.connect(ag); ag.connect(g.gain); o.connect(wf); wf.connect(g); g.connect(master); am.start(); o.start(); o.stop(c.currentTime+0.72); am.stop(c.currentTime+0.72); }
        else if(r<0.84){
          const s=c.createBufferSource(); s.buffer=noiseBuf(c,2); const f=c.createBiquadFilter(); f.type="bandpass"; f.Q.value=1.1; f.frequency.setValueAtTime(600,c.currentTime); f.frequency.exponentialRampToValueAtTime(1200,c.currentTime+1.1); f.frequency.exponentialRampToValueAtTime(500,c.currentTime+2); const g=c.createGain(); g.gain.setValueAtTime(0.0001,c.currentTime); g.gain.exponentialRampToValueAtTime(0.09,c.currentTime+0.6); g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+2); s.connect(f); f.connect(g); g.connect(master); s.start(); s.stop(c.currentTime+2); }
        }catch(e){}
      sched();
    },3500+R()*9000); };
    sched();
    return ()=>{ alive=false; if(tm) clearTimeout(tm); try{ master.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+0.4); src.stop(c.currentTime+0.45); l1.stop(c.currentTime+0.45); l2.stop(c.currentTime+0.45); }catch(e){} };
  }catch(e){ return null; }
}
/* ===== 🎵 MUSIQUE DU STADE : le chant typique, chanté par la foule ===== */
export const CHANT_MEL={ars:[[392,.35],[392,.35],[440,.35],[494,.35],[523,.35],[523,.35],[523,1.05],[587,.35],[659,.35],[740,.35],[740,.35],[740,.35],[523,1.05],[659,.35],[659,.35],[659,.35],[659,.35],[523,.35],[587,.35],[587,.7],[523,.35],[494,.35],[523,1.4]],mci:[[392,.2],[330,.2],[392,1],[349,.2],[392,.2],[440,.2],[392,.45],[392,.2],[349,.2],[392,1],[294,.2],[330,.2],[349,.2],[330,.2],[330,.2],[294,.2],[330,1],[262,.2],[294,.2],[330,.2],[262,.2],[262,.2],[440,.25],[494,.25],[440,.5],[392,1.7]],liv:[[330,.5],[294,.25],[262,.25],[330,.25],[294,.25],[262,1],[330,.5],[349,.25],[392,.25],[294,.25],[330,.25],[294,1],[349,.25],[349,.25],[392,.5],[349,.25],[330,.25],[392,.25],[330,.5],[294,1.5],[294,.25],[330,.25],[349,.25],[294,.25],[330,.25],[294,1],[440,.5],[440,.25],[440,.25],[392,.25],[440,.25],[392,.25],[349,.25],[392,.25],[440,1.25],[440,.5],[523,.25],[392,.25],[349,.25],[523,.5],[330,.25],[392,.25],[440,.25],[392,.25],[440,.25],[494,1.75]],che:[[523,.5],[440,.5],[523,.5],[440,.5],[523,.5],[440,.5],[523,.5],[440,.4]],/*Chelsea:Chel-sea!-chant réel Commons*/mun:[[392,.5],[392,.25],[392,.25],[440,.5],[494,.5],[392,.5],[392,.5],[440,.5],[494,.5],[523,1.5],[494,.5],[440,.5],[392,1.5]],tot:[[262,.5],[330,.5],[392,1],[330,.5],[392,.5],[440,.5],[392,.5],[330,1],[262,.5],[294,.5],[330,1.5],[392,.5],[330,.5],[262,1.5]],new:[[494,.3],[494,.3],[494,.3],[494,.3],[440,.3],[392,.6],[494,.3],[494,.3],[494,.3],[494,.3],[440,.3],[392,.6],[392,.3],[392,.3],[440,.3],[494,.3],[587,.5],[494,.3],[392,.6],[349,.3],[392,.3],[440,.3],[494,.3],[440,.3],[392,1.2]],avl:[[440,.35],[440,.35],[440,.35],[440,.35],[330,.35],[330,.7],[440,.35],[440,.35],[440,.35],[440,.35],[392,.35],[330,.7],[523,.3],[523,.3],[523,.3],[494,.3],[440,.6],[523,.3],[523,.3],[523,.3],[494,.3],[440,.6],[330,.3],[392,.3],[440,.3],[494,.3],[440,.3],[330,1]],bha:[[262,.4],[262,.4],[294,.4],[330,.4],[392,.5],[330,.4],[294,.4],[262,.8],[262,.4],[262,.4],[294,.4],[330,.4],[392,.5],[294,.4],[262,1.2],[392,.4],[392,.4],[330,.4],[294,.4],[262,.4],[294,.4],[262,1.6]],cov:[[294,.4],[330,.4],[294,.4],[247,.4],[196,.7],[294,.4],[330,.4],[294,.4],[247,.4],[196,.7],[392,.4],[294,.4],[330,.4],[440,.4],[392,.4],[294,1.2]],cry:[[587,.16],[587,.16],[587,.16],[587,.16],[587,.16],[587,.16],[494,.16],[494,.16],[494,.16],[494,.16],[494,.16],[494,.16],[392,.16],[392,.16],[392,.16],[392,.16],[392,.16],[392,.16],[440,.16],[440,.16],[440,.16],[440,.16],[440,.16],[440,.16],[587,.4],[494,.4],[392,.4],[440,1.2]],eve:[[262,.35],[262,.35],[262,.35],[262,.35],[330,.35],[392,.35],[392,.35],[440,.35],[392,.35],[330,.7],[262,1],[262,.35],[262,.35],[262,.35],[262,.35],[330,.35],[392,.35],[440,.35],[494,.35],[440,.35],[392,.7],[330,1]],ful:[[440,.4],[440,.4],[440,.4],[523,.8],[440,.4],[392,1.2],[440,.4],[440,.4],[440,.4],[440,.4],[523,.8],[440,.4],[392,1.2],[440,.4],[440,.4],[440,.4],[392,.4],[440,.4],[392,.4],[392,1.2]],bre:[[392,.4],[330,.4],[330,.4],[392,.4],[440,.4],[294,.8],[294,.4],[330,.4],[349,.4],[262,.4],[262,.4],[247,.4],[392,.4],[440,.4],[392,.8],[349,.4],[330,.4],[349,.4],[440,.4],[440,.4],[440,.4],[294,.4],[262,.4],[247,.8],[262,.4],[440,.4],[392,.4],[494,.4],[262,.4],[392,.4],[330,.4],[330,.4],[392,.4],[440,.4],[294,1.2],[262,.25],[262,.25],[262,.25],[262,.25],[262,.25],[294,.25],[262,.25],[262,.25],[262,.25],[262,.25],[294,.25],[330,.25],[262,.7]],nfo:[[294,.5],[330,.5],[370,.5],[440,1],[440,.5],[440,.25],[494,.25],[440,.5],[370,.5],[330,.5],[294,1],[330,.5],[370,.5],[330,.5],[294,.5],[247,.5],[294,1],[330,.5],[370,.5],[440,.5],[440,1.5]],bou:[[392,.22],[392,.22],[392,.22],[392,.22],[392,.22],[392,.22],[440,.22],[494,.5],[392,.22],[392,.22],[392,.22],[392,.22],[392,.22],[392,.22],[440,.22],[494,.5],[392,.22],[392,.22],[392,.22],[392,.22],[392,.22],[392,.22],[440,.22],[494,.22],[523,.22],[494,.22],[440,.22],[494,.9]],ips:[[392,.4],[330,.4],[330,.4],[262,.4],[262,.4],[294,.4],[294,.4],[262,.8],[392,.4],[330,.4],[330,.4],[262,.4],[262,.4],[294,.4],[294,.4],[262,.8]],lee:[[349,.4],[349,.4],[349,.4],[392,.4],[392,.4],[349,.4],[294,.7],[349,.4],[349,.4],[349,.4],[330,.4],[349,.4],[349,.4],[294,.7],[392,.4],[440,.4],[466,.4],[523,.3],[466,.3],[440,.3],[349,.4],[294,.7],[440,.35],[466,.35],[523,1],[466,.35],[523,.35],[587,1.4]],sun:[[220,1],[220,.5],[233,.5],[220,.5],[208,.5],[220,1],[277,.5],[220,.5],[165,1.5],[220,1],[262,.5],[277,.5],[262,.5],[220,1.5]],hul:[[392,.4],[392,.4],[392,.4],[392,.4],[523,.4],[494,.4],[392,.7],[330,.4],[392,.4],[349,.4],[330,.4],[294,.7],[262,.4],[294,.4],[330,.4],[262,.7],[247,.4],[262,.4],[294,.4],[262,1],[294,.4],[330,.4],[349,.4],[392,.4],[349,.4],[330,.4],[294,.4],[262,1.4]],
rma:[[330,.7],[392,.7],[330,.7],[294,1.2],[392,1.6]],bar:[[294,.7],[330,.7],[392,.7],[440,.7],[392,1.4]],atm:[[349,.5],[349,.5],[392,.5],[349,.5],[330,.8],[349,1]],ath:[[392,.5],[392,.5],[440,.5],[392,.5],[349,.8],[392,1]],vil:[[440,.3],[440,.3],[466,.3],[466,.3],[440,.3],[392,.9]],bet:[[392,.5],[349,.5],[330,.5],[349,.8],[392,.5],[392,1]],rso:[[330,.5],[392,.5],[440,.5],[392,.5],[330,.8],[294,1]],val:[[349,.5],[349,.5],[392,.5],[440,.8],[392,.5],[349,1]],sev:[[392,.5],[440,.5],[523,.5],[440,.5],[392,.5],[440,1.2]],cel:[[349,.5],[349,.5],[392,.5],[349,.5],[330,.8],[349,1]],ray:[[330,.5],[349,.5],[392,.5],[349,.5],[330,.8],[294,1]],osa:[[294,.5],[294,.5],[330,.5],[392,.8],[330,.5],[294,1]],rac:[[262,.5],[294,.5],[330,.5],[294,.5],[262,.8],[247,1]],dep:[[330,.5],[262,.5],[294,.5],[330,.8],[294,.5],[262,1]],mal:[[349,.5],[415,.5],[440,.5],[415,.5],[392,.8],[349,1]],get:[[294,.5],[294,.5],[262,.5],[294,.8],[330,.5],[294,1]],esp:[[330,.5],[392,.5],[330,.5],[294,.5],[330,.8],[392,1]],ala:[[294,.5],[330,.5],[294,.5],[262,.5],[294,.8],[330,1]],lev:[[349,.5],[392,.5],[349,.5],[330,.5],[349,.8],[392,1]],elc:[[330,.5],[294,.5],[330,.5],[349,.5],[330,.8],[294,1]],
int:[[233,.7],[294,.7],[349,.7],[294,.7],[233,1.2]],mi:[[277,.7],[330,.7],[415,.7],[330,.7],[277,1.2]],juv:[[233,.9],[262,.9],[311,.9],[349,1.3],[311,.9],[294,1.5]],nap:[[330,.9],[294,.9],[262,1.1],[294,.9],[330,1.5]],ata:[[294,.5],[330,.5],[392,.5],[392,.5],[440,.8],[392,1]],rom:[[392,.6],[440,.6],[494,.6],[440,.6],[392,.9],[440,1.2]],laz:[[330,.6],[392,.6],[440,.6],[392,.6],[330,.9],[392,1.2]],fio:[[349,.5],[392,.5],[440,.5],[392,.5],[349,.8],[349,1]],bol:[[294,.5],[330,.5],[294,.5],[262,.5],[294,.8],[330,1]],tor:[[233,.5],[262,.5],[294,.5],[262,.5],[233,.8],[294,1]],udi:[[294,.5],[294,.5],[330,.5],[349,.5],[330,.8],[294,1]],gen:[[262,.6],[294,.6],[330,.6],[392,.6],[330,.9],[262,1]],cag:[[330,.5],[294,.5],[262,.5],[294,.5],[330,.8],[294,1]],com:[[294,.5],[330,.5],[392,.5],[330,.5],[294,.8],[262,1]],par:[[349,.5],[330,.5],[294,.5],[330,.5],[349,.8],[294,1]],lec:[[330,.5],[392,.5],[440,.5],[392,.5],[330,.8],[392,1]],sas:[[294,.5],[349,.5],[392,.5],[349,.5],[294,.8],[330,1]],ven:[[262,.5],[294,.5],[330,.5],[392,.5],[440,.8],[392,1]],fro:[[294,.5],[294,.5],[330,.5],[294,.5],[262,.8],[294,1]],mza:[[349,.5],[349,.5],[392,.5],[440,.8],[392,.5],[349,1]],
bay:[[262,.6],[330,.6],[392,.6],[330,.6],[262,.9],[247,1.3]],lev2:[[330,.5],[392,.5],[440,.5],[392,.5],[330,.8],[349,1]],bvb:[[294,.5],[294,.5],[370,.5],[370,.5],[440,.5],[440,1.1]],rbl:[[262,.5],[330,.5],[392,.5],[440,.5],[392,.8],[330,1]],sge:[[392,.5],[440,.5],[494,.5],[440,.5],[392,.9],[392,1]],vfb:[[294,.5],[349,.5],[349,.5],[392,.8],[349,.5],[294,1]],wob:[[349,.5],[330,.5],[294,.5],[330,.5],[349,.8],[294,1]],scf:[[330,.5],[349,.5],[392,.5],[349,.5],[330,.8],[330,1]],m05:[[262,.5],[294,.5],[330,.5],[392,.5],[349,.8],[294,1]],svw:[[294,.5],[294,.5],[330,.5],[392,.8],[330,.5],[294,1]],tsg:[[349,.5],[392,.5],[440,.5],[392,.8],[349,.5],[330,1]],fcu:[[233,.5],[262,.5],[294,.5],[262,.5],[233,.8],[294,1]],fca:[[294,.5],[330,.5],[294,.5],[262,.5],[294,.8],[330,1]],bmg:[[330,.5],[294,.5],[330,.5],[392,.8],[330,.5],[294,1]],hsv:[[392,.5],[349,.5],[330,.5],[349,.5],[392,.8],[392,1]],koe:[[349,.5],[349,.5],[330,.5],[349,.8],[392,.5],[349,1]],elv:[[294,.5],[349,.5],[392,.5],[440,.5],[392,.8],[349,1]],s04:[[330,.6],[392,.6],[392,.6],[523,1.2],[494,.6],[523,.6],[587,1.5]],scp:[[294,.5],[330,.5],[392,.5],[330,.5],[294,.8],[262,1]],
psg:[[294,.5],[294,.5],[262,.5],[294,.9],[349,.5],[349,.9]],om:[[220,.6],[262,.6],[294,.6],[262,.6],[220,.9],[175,1.4]],asm:[[440,.5],[494,.5],[523,.5],[494,.5],[440,.8],[523,1]],lyo:[[392,.5],[392,.5],[440,.5],[494,.8],[440,.5],[392,1]],losc:[[294,.5],[349,.5],[392,.5],[349,.5],[294,.8],[330,1]],nic:[[330,.5],[392,.5],[392,.5],[440,.8],[392,.5],[330,1]],rcl:[[392,.35],[392,.35],[392,.35],[330,.8],[349,.35],[349,.35],[349,.35],[294,1]],ras:[[262,.5],[294,.5],[330,.5],[392,.5],[330,.8],[294,1]],srfc:[[349,.5],[330,.5],[294,.5],[330,.8],[392,.5],[349,1]],tfc:[[294,.5],[330,.5],[349,.5],[392,.8],[349,.5],[294,1]],sb29:[[330,.5],[349,.5],[392,.5],[440,.8],[392,.5],[330,1]],hac:[[262,.5],[294,.5],[262,.5],[294,.8],[330,.5],[262,1]],aja:[[392,.5],[392,.5],[349,.5],[392,.8],[440,.5],[392,1]],sco:[[330,.5],[330,.5],[294,.5],[330,.8],[392,.5],[330,1]],fcl:[[294,.5],[330,.5],[294,.5],[262,.5],[294,.8],[330,1]],pfc:[[349,.5],[330,.5],[349,.5],[392,.8],[349,.5],[330,1]],tro:[[294,.5],[294,.5],[330,.5],[349,.5],[330,.8],[294,1]],lem:[[262,.5],[262,.5],[294,.5],[330,.8],[294,.5],[262,1]],
boss:[[311,.16],[349,.16],[311,.16],[349,.16],[311,.16],[349,.16],[311,.16],[349,.5],[349,.16],[370,.16],[349,.16],[370,.16],[349,.16],[370,.16],[349,.16],[370,.5],[415,.16],[466,.16],[415,.16],[466,.16],[415,.16],[466,.16],[415,.16],[466,.5],[349,.16],[311,.16],[349,.16],[311,.16],[349,.16],[370,.9]]};
export function genChant(id){
  let h=7; for(let i=0;i<id.length;i++) h=(h*31+id.charCodeAt(i))%997;
  const base=[165,185,196,220,247][h%5];
  const pat=[[1,1.19,1.33,1.5,1.19,1],[1,1.5,1.33,1.5,2,1.5],[1.19,1,1.19,1.33,1.5,1.33]][h%3];
  const durs=[[.6,.6,.6,.6,.6,1],[.5,.5,.9,.5,.9,1.2],[.7,.7,.7,.7,1,1.4]][(h>>2)%3];
  return pat.map((p,i)=>[base*p,durs[i]]);
}
export function playNarcotic(){
  const c=actx(); if(!c) return null;
  try{
    const E=60/102/2, CY=32*E, LOOPS=3;
    const master=c.createGain(); master.gain.value=0.0001; master.gain.linearRampToValueAtTime(0.5,c.currentTime+0.4); master.connect(out(c));
    let sh=null; try{ const n=1024, cu=new Float32Array(n); for(let i=0;i<n;i++){ const x=i/(n-1)*2-1; cu[i]=Math.tanh(2.2*x); } sh=c.createWaveShaper(); sh.curve=cu; }catch(e){ sh=null; }
    const gBus=c.createGain(); gBus.gain.value=0.30;
    const gF=c.createBiquadFilter(); gF.type="lowpass"; gF.frequency.value=2600; gF.Q.value=0.9;
    gBus.connect(gF); if(sh){ gF.connect(sh); sh.connect(master); } else gF.connect(master);
    const bBus=c.createGain(); bBus.gain.value=0.38; const bF=c.createBiquadFilter(); bF.type="lowpass"; bF.frequency.value=320; bBus.connect(bF); bF.connect(master);
    const coBus=c.createGain(); coBus.gain.value=0.10; const coF=c.createBiquadFilter(); coF.type="lowpass"; coF.frequency.value=1200; coBus.connect(coF); coF.connect(master);
    const rf=[[622.25,0,.55],[698.46,1,.55],[622.25,2,.55],[698.46,3,.55],[622.25,4,.55],[698.46,5,.55],[622.25,6,.55],[739.99,6.5,1.5],
      [698.46,8,.55],[739.99,9,.55],[698.46,10,.55],[739.99,11,.55],[698.46,12,.55],[739.99,13,.55],[830.61,14,.55],[932.33,14.5,1.5],
      [830.61,16,.55],[932.33,17,.55],[830.61,18,.55],[932.33,19,.55],[830.61,20,.55],[932.33,21,.55],[830.61,22,.55],[698.46,22.5,1.5],
      [622.25,24,.55],[698.46,25,.55],[622.25,26,.55],[698.46,27,.55],[739.99,28.5,.5],[698.46,30,2]];
    const bs=[[69.30,0,7.5],[77.78,8,6.5],[46.25,15,.5],[46.25,15.5,.5],[46.25,16,.5],[46.25,16.5,.5],[46.25,17,1],[46.25,18,2],[46.25,21,.5],[46.25,22,1],[46.25,23,1.5],[69.30,24,5.5],[51.91,30,2]];
    const chords=[[277.18,415.30],[311.13,466.16],[185,369.99],[277.18,415.30]];
    const src=[], bufs=[]; const t0=c.currentTime+0.15;
    const bed=c.createBufferSource(); bed.buffer=noiseBuf(c,6); bed.loop=true;
    const bf=c.createBiquadFilter(); bf.type="lowpass"; bf.frequency.value=750;
    const bg=c.createGain(); bg.gain.setValueAtTime(0.0001,t0+0.1); bg.gain.linearRampToValueAtTime(0.10,t0+1.2); bg.gain.setValueAtTime(0.10,t0+LOOPS*CY-2); bg.gain.linearRampToValueAtTime(0.0001,t0+LOOPS*CY);
    bed.connect(bf); bf.connect(bg); bg.connect(master); bed.start(t0+0.1); bufs.push(bed);
    const dCl=(t)=>{ try{ for(let k=0;k<26;k++){ const dt=t+(R()*0.06-0.01); const s=c.createBufferSource(); s.buffer=noiseBuf(c,.025);
        const f=c.createBiquadFilter(); f.type="bandpass"; f.frequency.value=1900+R()*500; f.Q.value=1.3;
        const g=c.createGain(); g.gain.setValueAtTime(0.05+R()*0.06,dt); g.gain.exponentialRampToValueAtTime(0.0001,dt+0.05);
        s.connect(f); f.connect(g); g.connect(master); s.start(dt); s.stop(dt+0.06); } }catch(e){} };
    const mkOsc=(type,fr,t,d,g,dest)=>{ const o=c.createOscillator(); o.type=type; o.frequency.value=fr;
      const gg=c.createGain(); gg.gain.setValueAtTime(0.0001,t); gg.gain.exponentialRampToValueAtTime(g,t+0.012); gg.gain.setValueAtTime(g,t+Math.max(0.02,d*0.7)); gg.gain.exponentialRampToValueAtTime(0.0001,t+d);
      o.connect(gg); gg.connect(dest); o.start(t); o.stop(t+d+0.05); src.push(o); };
    const dK=(t,v)=>{ try{ const o=c.createOscillator(); o.frequency.setValueAtTime(120,t); o.frequency.exponentialRampToValueAtTime(40,t+0.09); const g=c.createGain(); g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(0.0001,t+0.16); o.connect(g); g.connect(master); o.start(t); o.stop(t+0.18); src.push(o); }catch(e){} };
    const dS=(t,v)=>{ try{ const s=c.createBufferSource(); s.buffer=noiseBuf(c,.22); const f=c.createBiquadFilter(); f.type="highpass"; f.frequency.value=1700; const g=c.createGain(); g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(0.0001,t+0.2); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t+0.22); }catch(e){} };
    const dH=(t,v)=>{ try{ const s=c.createBufferSource(); s.buffer=noiseBuf(c,.09); const f=c.createBiquadFilter(); f.type="highpass"; f.frequency.value=7000; const g=c.createGain(); g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(0.0001,t+0.09); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t+0.1); }catch(e){} };
    const dC=(t)=>{ try{ const s=c.createBufferSource(); s.buffer=noiseBuf(c,1.4); const f=c.createBiquadFilter(); f.type="highpass"; f.frequency.value=4500; const g=c.createGain(); g.gain.setValueAtTime(0.4,t); g.gain.exponentialRampToValueAtTime(0.0001,t+1.3); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t+1.4); }catch(e){} };
    for(let L=0;L<LOOPS;L++){ const off=t0+L*CY;
      for(const n of rf){ const t=off+n[1]*E, d=n[2]*E; mkOsc("sawtooth",n[0]*0.9959,t,d,0.9,gBus); mkOsc("sawtooth",n[0]*1.0041,t,d,0.9,gBus); }
      for(const n of bs) mkOsc("sawtooth",n[0],off+n[1]*E,n[2]*E,0.9,bBus);
      for(let bar=0;bar<4;bar++) for(const f of chords[bar]) mkOsc("triangle",f,off+bar*8*E,8*E,0.06,coBus);
      dC(off);
      const dC2=(t)=>{ try{ const s=c.createBufferSource(); s.buffer=noiseBuf(c,2); const f=c.createBiquadFilter(); f.type="highpass"; f.frequency.value=3000; const g=c.createGain(); g.gain.setValueAtTime(0.25,t); g.gain.exponentialRampToValueAtTime(0.0001,t+1.9); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t+2); }catch(e){} }; dC2(off+16*E);
      for(let bar=0;bar<4;bar++){ const b=off+bar*8*E;
        dK(b,1.15); dK(b+E,1.15); dK(b+4*E,1.15); dK(b+5*E,1.15); dK(b+3*E,0.45); dK(b+7*E,0.45);
        dS(b+2*E,1.0); dS(b+6*E,1.0); dS(b+4.5*E,0.4);
        dCl(b+2*E); dCl(b+6*E);
        for(let e2=0;e2<8;e2++) dH(b+e2*E,e2%2?0.34:0.55);
        dH(b+3.5*E,0.3); dH(b+7.5*E,0.3);
      }
    }
    const tEnd=t0+LOOPS*CY+0.2;
    master.gain.setValueAtTime(0.5,tEnd); master.gain.linearRampToValueAtTime(0.0001,tEnd+0.5);
    for(const o of src){ try{ o.stop(tEnd+0.6); }catch(e){} }
    for(const s of bufs){ try{ s.stop(tEnd+0.6); }catch(e){} }
    return ()=>{ const t=c.currentTime; try{ master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value,t); master.gain.exponentialRampToValueAtTime(0.0001,t+0.35); }catch(e){} for(const o of src){ try{ o.stop(t+0.4); }catch(e){} } for(const s of bufs){ try{ s.stop(t+0.45); }catch(e){} } };
  }catch(e){ return null; }
}
export function chantUrlFor(id){ const rc=REAL_CHANT[id]; if(!rc) return null; return Array.isArray(rc)?rc[Math.floor(R()*rc.length)]:rc; }
export function warmChant(id){ try{ const u=chantUrlFor(id); if(u) return blobJob(u); }catch(e){} return null; }
export function playStadiumChant(id){
  if(id==="boss"){ const n=playNarcotic(); if(n) return n; }
  const url=chantUrlFor(id);
  if(url&&AUDIO_READY[url]){
    /* le chant est déjà en mémoire : lecture instantanée */
    const a=mkAudio(url,true,0.9); let syn=null;
    if(a){ a.onerror=()=>{ if(!syn) syn=playOrganChant(id); }; return ()=>{ killAudio(a); if(syn){try{syn();}catch(e){}} }; }
  }
  /* pas encore prêt : on chauffe en arrière-plan pour la prochaine fois, et on joue le chant d'orgue synthétisé — zéro latence */
  try{ if(url) blobJob(url); }catch(e){}
  return playOrganChant(id);
}
export let VOICE_WAVE=null;
export function playOrganChant(id){
  const c=actx(); if(!c) return null;
  try{
    const notes=CHANT_MEL[id]||genChant(id);
    if(!VOICE_WAVE){ const re=[0,1,0.32,0.22,0.12,0.09,0.05,0.04], im=[0,0,0.1,0.05,0.03,0.02,0.01,0]; try{ VOICE_WAVE=c.createPeriodicWave(new Float32Array(re),new Float32Array(im),{disableNormalization:false}); }catch(e){ VOICE_WAVE=null; } }
    const dur=notes.reduce((s,n)=>s+n[1],0)+0.3;
    const master=c.createGain(); master.gain.value=0.4;
    let wet=c.createGain(); wet.gain.value=0.32; let dry=c.createGain(); dry.gain.value=0.9;
    try{ const irLen=Math.floor(c.sampleRate*2.4), ir=c.createBuffer(2,irLen,c.sampleRate);
      for(let ch=0;ch<2;ch++){ const dd=ir.getChannelData(ch); for(let i=0;i<irLen;i++) dd[i]=(R()*2-1)*Math.pow(1-i/irLen,2.4)*0.5; }
      const conv=c.createConvolver(); conv.buffer=ir; const wf=c.createBiquadFilter(); wf.type="lowpass"; wf.frequency.value=1600;
      master.connect(dry); dry.connect(out(c)); master.connect(conv); conv.connect(wf); wf.connect(wet); wet.connect(out(c));
    }catch(e){ master.connect(out(c)); }
    const voices=[];
    for(let v=0;v<6;v++){
      const bus=c.createGain(); bus.gain.value=(v===5?0.5:1)*(0.16+R()*0.06);
      const fm=c.createBiquadFilter(); fm.type="bandpass"; fm.Q.value=1.1; fm.frequency.value=v<4?720:1080;
      const vib=c.createOscillator(); vib.frequency.value=4.2+R()*1.6; const vg=c.createGain(); vg.gain.value=v<4?3.2:2.2; vib.connect(vg); vib.start();
      const trem=c.createOscillator(); trem.frequency.value=0.5+R()*0.5; const tg=c.createGain(); tg.gain.value=0.03; trem.connect(tg); tg.connect(bus.gain); trem.start();
      bus.connect(fm); fm.connect(master); voices.push({bus:bus,vib:vg,vibO:vib,tremO:trem});
    }
    const keep=[voices[0].vibO,voices[0].tremO];
    const t0=c.currentTime+0.25, LOOPS=4, oscs=[];
    for(let L=0;L<LOOPS;L++){
      let t=t0+L*dur;
      for(let i=0;i<notes.length;i++){
        const f=notes[i][0], d=notes[i][1];
        for(let v=0;v<6;v++){ const o=c.createOscillator(); if(VOICE_WAVE){ try{ o.setPeriodicWave(VOICE_WAVE); }catch(e){ o.type="sawtooth"; } } else o.type="sawtooth";
          const det=(R()*8-4); o.frequency.value=(v===5?f/2:f)*(1+det/1200); voices[v].vib.connect(o.frequency);
          const g=c.createGain(); const atk=Math.min(0.05+R()*0.05,d*0.35), hum=Math.min(R()*0.028,d*0.25); // atk
          g.gain.setValueAtTime(0.0001,t+hum); g.gain.exponentialRampToValueAtTime(1,t+hum+atk);
          g.gain.setValueAtTime(1,t+d*0.7); g.gain.exponentialRampToValueAtTime(0.0001,t+d);
          o.connect(g); g.connect(voices[v].bus); o.start(t+hum); o.stop(t+d+0.06); oscs.push(o);
        }
        const bd=c.createOscillator(); bd.type="sine"; bd.frequency.setValueAtTime(120,t); bd.frequency.exponentialRampToValueAtTime(52,t+0.12);
        const bg=c.createGain(); bg.gain.setValueAtTime(Math.min(0.20,d*0.9),t); bg.gain.exponentialRampToValueAtTime(0.0001,t+0.16); bd.connect(bg); bg.connect(master); bd.start(t); bd.stop(t+0.18); oscs.push(bd);
        if(i%2===1){ const s=c.createBufferSource(); s.buffer=noiseBuf(c,0.05); const cf=c.createBiquadFilter(); cf.type="bandpass"; cf.Q.value=1.2; cf.frequency.value=1500; const cg=c.createGain(); cg.gain.setValueAtTime(0.09,t); cg.gain.exponentialRampToValueAtTime(0.0001,t+0.05); s.connect(cf); cf.connect(cg); cg.connect(master); s.start(t); s.stop(t+0.06); }
        t+=d;
      }
    }
    return ()=>{ try{ master.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+0.4); oscs.forEach(o=>{try{o.stop(c.currentTime+0.45);}catch(e){}}); voices.forEach(v=>{try{v.vibO.stop(c.currentTime+0.45);v.tremO.stop(c.currentTime+0.45);}catch(e){}}); }catch(e){} };
  }catch(e){ return null; }
}
export function crowdSwell(v){
  const c=actx(); if(!c) return; try{ const d=1.6, s=c.createBufferSource(); s.buffer=noiseBuf(c,d);
    const f=c.createBiquadFilter(); f.type="bandpass"; f.Q.value=1.2; f.frequency.setValueAtTime(700,c.currentTime); f.frequency.exponentialRampToValueAtTime(1500,c.currentTime+d*0.6);
    const g=c.createGain(); g.gain.setValueAtTime(0.03,c.currentTime); g.gain.exponentialRampToValueAtTime(v,c.currentTime+d*0.7); g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+d);
    s.connect(f); f.connect(g); g.connect(out(c)); s.start(); s.stop(c.currentTime+d); }catch(e){}
}
export function crowdRoar(){
  const c=actx(); if(!c) return; try{ const d=3.2, s=c.createBufferSource(); s.buffer=noiseBuf(c,d);
    const f=c.createBiquadFilter(); f.type="lowpass"; f.frequency.value=2100;
    const f2=c.createBiquadFilter(); f2.type="bandpass"; f2.Q.value=.8; f2.frequency.setValueAtTime(1400,c.currentTime); f2.frequency.exponentialRampToValueAtTime(600,c.currentTime+d);
    const g=c.createGain(); g.gain.setValueAtTime(0.0001,c.currentTime); g.gain.exponentialRampToValueAtTime(0.42,c.currentTime+0.18); g.gain.setValueAtTime(0.36,c.currentTime+1.8); g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+d);
    s.connect(f2); f2.connect(f); f.connect(g); g.connect(out(c)); s.start(); s.stop(c.currentTime+d);
    for(let v=0;v<8;v++){ const o=c.createOscillator(); o.type="sawtooth"; o.frequency.setValueAtTime(320+R()*160,c.currentTime); o.frequency.exponentialRampToValueAtTime(240+R()*120,c.currentTime+1.1);
      const vf=c.createBiquadFilter(); vf.type="bandpass"; vf.Q.value=2.2; vf.frequency.value=900;
      const vg=c.createGain(); vg.gain.setValueAtTime(0.0001,c.currentTime); vg.gain.exponentialRampToValueAtTime(0.035,c.currentTime+0.12); vg.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+1.6);
      o.connect(vf); vf.connect(vg); vg.connect(out(c)); o.start(); o.stop(c.currentTime+1.7); }
    for(let v=0;v<6;v++){ const o=c.createOscillator(); o.type="sawtooth"; o.frequency.setValueAtTime(150+R()*40,c.currentTime); o.frequency.linearRampToValueAtTime(200+R()*50,c.currentTime+0.5); o.frequency.linearRampToValueAtTime(170+R()*40,c.currentTime+2.2);
      const vf=c.createBiquadFilter(); vf.type="bandpass"; vf.Q.value=1.6; vf.frequency.setValueAtTime(500,c.currentTime); vf.frequency.linearRampToValueAtTime(750,c.currentTime+0.6);
      const vg=c.createGain(); vg.gain.setValueAtTime(0.0001,c.currentTime); vg.gain.exponentialRampToValueAtTime(0.03,c.currentTime+0.3); vg.gain.setValueAtTime(0.03,c.currentTime+1.4); vg.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+2.3);
      o.connect(vf); vf.connect(vg); vg.connect(out(c)); o.start(); o.stop(c.currentTime+2.4); }
    [523,659,784].forEach((fq,i)=>tone(fq,i*0.12,.5,"square",.03)); }catch(e){}
}
export function crowdHush(){
  const c=actx(); if(!c) return; try{ const d=2.4, s=c.createBufferSource(); s.buffer=noiseBuf(c,d);
    const f=c.createBiquadFilter(); f.type="bandpass"; f.Q.value=3; f.frequency.value=2600;
    const g=c.createGain(); g.gain.setValueAtTime(0.12,c.currentTime); g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+d);
    s.connect(f); f.connect(g); g.connect(out(c)); s.start(); s.stop(c.currentTime+d);
    for(let v=0;v<6;v++){ const o=c.createOscillator(); o.type="sawtooth"; o.frequency.setValueAtTime(280+R()*80,c.currentTime); o.frequency.exponentialRampToValueAtTime(140+R()*40,c.currentTime+1.4);
      const vf=c.createBiquadFilter(); vf.type="bandpass"; vf.Q.value=2.4; vf.frequency.setValueAtTime(650,c.currentTime); vf.frequency.exponentialRampToValueAtTime(380,c.currentTime+1.4);
      const vg=c.createGain(); vg.gain.setValueAtTime(0.0001,c.currentTime); vg.gain.exponentialRampToValueAtTime(0.028,c.currentTime+0.25); vg.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+1.7);
      o.connect(vf); vf.connect(vg); vg.connect(out(c)); o.start(); o.stop(c.currentTime+1.8); } }catch(e){}
}
export function crowdOhh(){ const c=actx(); if(!c) return; try{ const d=2.2, s=c.createBufferSource(); s.buffer=noiseBuf(c,d);
  const g=c.createGain(); g.gain.setValueAtTime(0.0001,c.currentTime); g.gain.exponentialRampToValueAtTime(0.5,c.currentTime+0.45); g.gain.setValueAtTime(0.5,c.currentTime+1.1); g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+d);
  [[520,.5],[980,.28],[2400,.12]].forEach(fm=>{ const f=c.createBiquadFilter(); f.type="bandpass"; f.Q.value=6; f.frequency.setValueAtTime(fm[0]*1.25,c.currentTime); f.frequency.exponentialRampToValueAtTime(fm[0]*0.8,c.currentTime+d); const fg=c.createGain(); fg.gain.value=fm[1]; s.connect(f); f.connect(fg); fg.connect(g); });
  const s2=c.createBufferSource(); s2.buffer=noiseBuf(c,d); const f2=c.createBiquadFilter(); f2.type="bandpass"; f2.Q.value=3; f2.frequency.setValueAtTime(300,c.currentTime); f2.frequency.exponentialRampToValueAtTime(180,c.currentTime+d); const g2=c.createGain(); g2.gain.setValueAtTime(0.0001,c.currentTime); g2.gain.exponentialRampToValueAtTime(0.3,c.currentTime+0.5); g2.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+d); s2.connect(f2); f2.connect(g2); g2.connect(out(c));
  s.connect(g); g.connect(out(c)); s.start(); s.stop(c.currentTime+d); s2.start(); s2.stop(c.currentTime+d); }catch(e){} }
export function crowdApplause(){
  const c=actx(); if(!c) return; try{ const D=2.6, g=c.createGain();
    g.gain.setValueAtTime(0.0001,c.currentTime); g.gain.exponentialRampToValueAtTime(0.5,c.currentTime+0.25); g.gain.setValueAtTime(0.5,c.currentTime+1.5); g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+D);
    g.connect(out(c));
    const f=c.createBiquadFilter(); f.type="bandpass"; f.Q.value=1.4; f.frequency.value=2100; f.connect(g);
    let n=Math.floor(D*95);
    for(let i=0;i<n;i++){ const t=R()*D, s=c.createBufferSource(); s.buffer=noiseBuf(c,0.02);
      const cg=c.createGain(); cg.gain.setValueAtTime(0.5+R()*0.5,c.currentTime+t); cg.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+t+0.02);
      s.connect(cg); cg.connect(f); s.start(c.currentTime+t); s.stop(c.currentTime+t+0.025); }
  }catch(e){} }
export function crowdMurmur(){ const c=actx(); if(!c) return null; try{ const s=c.createBufferSource(); s.buffer=noiseBuf(c,6); s.loop=true; const f=c.createBiquadFilter(); f.type="lowpass"; f.frequency.value=700; const g=c.createGain(); g.gain.value=0.055; s.connect(f); f.connect(g); g.connect(out(c)); s.start(); return ()=>{ try{ g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+0.3); s.stop(c.currentTime+0.35); }catch(e){} }; }catch(e){ return null; } }
export function pad(c,f,t,d,v,q){ try{ const o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain(),fl=c.createBiquadFilter(); o.type="sawtooth"; o2.type="sawtooth"; o.frequency.value=f; o2.frequency.value=f*1.006; fl.type="lowpass"; fl.frequency.value=q||900; g.gain.setValueAtTime(0.0001,c.currentTime+t); g.gain.exponentialRampToValueAtTime(v,c.currentTime+t+0.25); g.gain.setValueAtTime(v,c.currentTime+t+d*0.6); g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+t+d); o.connect(fl); o2.connect(fl); fl.connect(g); g.connect(out(c)); o.start(c.currentTime+t); o2.start(c.currentTime+t); o.stop(c.currentTime+t+d+0.05); o2.stop(c.currentTime+t+d+0.05); }catch(e){} }
export function drone(c,f,d,v){ try{ const o=c.createOscillator(),g=c.createGain(),fl=c.createBiquadFilter(); o.type="sawtooth"; o.frequency.value=f; fl.type="lowpass"; fl.frequency.value=200; g.gain.setValueAtTime(0.0001,c.currentTime); g.gain.exponentialRampToValueAtTime(v,c.currentTime+1.2); g.gain.setValueAtTime(v,c.currentTime+d-1.5); g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+d); o.connect(fl); fl.connect(g); g.connect(out(c)); o.start(); o.stop(c.currentTime+d); }catch(e){} }
export function bell(t,f,v){ const c=actx(); if(!c) return; try{ const o=c.createOscillator(),g=c.createGain(); o.type="sine"; o.frequency.value=f; const o2=c.createOscillator(); o2.type="sine"; o2.frequency.value=f*2.76; const g2=c.createGain(); g2.gain.value=.3; g.gain.setValueAtTime(v,c.currentTime+t); g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+t+2.2); o.connect(g); o2.connect(g2); g2.connect(g); g.connect(out(c)); o.start(c.currentTime+t); o2.start(c.currentTime+t); o.stop(c.currentTime+t+2.2); o2.stop(c.currentTime+t+2.2); }catch(e){} }
export function pizz(t,f,v){ const c=actx(); if(!c) return; try{ const o=c.createOscillator(),g=c.createGain(); o.type="triangle"; o.frequency.value=f; g.gain.setValueAtTime(v,c.currentTime+t); g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+t+.19); o.connect(g); g.connect(out(c)); o.start(c.currentTime+t); o.stop(c.currentTime+t+.2); }catch(e){} }
export function kick(t,v){
  tone(110,t,.16,"sine",v,40);
  const c=actx(); if(!c) return; try{ const s=c.createBufferSource(); s.buffer=noiseBuf(c,0.04); const f=c.createBiquadFilter(); f.type="highpass"; f.frequency.value=900; const g=c.createGain(); g.gain.setValueAtTime(v*0.55,c.currentTime+t); g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+t+0.04); s.connect(f); f.connect(g); g.connect(out(c)); s.start(c.currentTime+t); s.stop(c.currentTime+t+0.05); }catch(e){} }
export function snare(t,v){ const c=actx(); if(!c) return; try{ const s=c.createBufferSource(); s.buffer=noiseBuf(c,.22); const f=c.createBiquadFilter(); f.type="highpass"; f.frequency.value=1700; const g=c.createGain(); g.gain.setValueAtTime(v,c.currentTime+t); g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+t+.2); s.connect(f); f.connect(g); g.connect(out(c)); s.start(c.currentTime+t); s.stop(c.currentTime+t+.22); }catch(e){} }
export function hat(t,v){ const c=actx(); if(!c) return; try{ const s=c.createBufferSource(); s.buffer=noiseBuf(c,.06); const f=c.createBiquadFilter(); f.type="highpass"; f.frequency.value=7000; const g=c.createGain(); g.gain.setValueAtTime(v,c.currentTime+t); g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+t+.06); s.connect(f); f.connect(g); g.connect(out(c)); s.start(c.currentTime+t); s.stop(c.currentTime+t+.06); }catch(e){} }
export function shep(t,v){ const c=actx(); if(!c) return; try{ const s=c.createBufferSource(); s.buffer=noiseBuf(c,.9); const f=c.createBiquadFilter(); f.type="bandpass"; f.Q.value=2; f.frequency.setValueAtTime(2600,c.currentTime+t); f.frequency.exponentialRampToValueAtTime(900,c.currentTime+t+.85); const g=c.createGain(); g.gain.setValueAtTime(0.0001,c.currentTime+t); g.gain.exponentialRampToValueAtTime(v,c.currentTime+t+.15); g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+t+.9); s.connect(f); f.connect(g); g.connect(out(c)); s.start(c.currentTime+t); s.stop(c.currentTime+t+.9); }catch(e){} }
export function braaam(t,v){
  const c=actx(); if(!c) return; [55,82.5,110].forEach((f,i)=>{ try{ const o=c.createOscillator(),g=c.createGain(),fl=c.createBiquadFilter(); o.type="sawtooth"; o.frequency.setValueAtTime(f*.985,c.currentTime+t); o.frequency.linearRampToValueAtTime(f,c.currentTime+t+1.1); fl.type="lowpass"; fl.frequency.setValueAtTime(300,c.currentTime+t); fl.frequency.exponentialRampToValueAtTime(1400,c.currentTime+t+1.2); g.gain.setValueAtTime(0.0001,c.currentTime+t); g.gain.exponentialRampToValueAtTime(v/(i+1),c.currentTime+t+.5); g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+t+1.7); o.connect(fl); fl.connect(g); g.connect(out(c)); o.start(c.currentTime+t); o.stop(c.currentTime+t+1.8); }catch(e){} });
}
export function impact(t,v){ tone(55,t,.9,"sine",v,32); tone(37,t,1.3,"sine",v*0.7,25); }
export function startStress(k){
  const c=actx(); let alive=true; const stopAll=()=>{ alive=false; };
  if(k==="bronze"){
    const BPM=122, beat=60/BPM, bar=beat*4; let bi=0;
    const ch=[[262,330,392],[220,277,330],[196,247,294],[233,294,370]];
    const arp=[392,523,659,523,392,523,659,784];
    const iv=setInterval(()=>{ if(!alive) return; const t=bi*bar;
      for(let b=0;b<4;b++) kick(t+b*beat,.14);
      snare(t+beat,.05); snare(t+3*beat,.05);
      for(let b=0;b<4;b++) hat(t+b*beat+beat/2,.03);
      ch[bi%4].forEach(f=>tone(f,t,.35,"sawtooth",.02));
      for(let a=0;a<8;a++) tone(arp[a],t+a*beat/2,.14,"square",.015);
      bi++;
    },bar*1000);
    return ()=>{ stopAll(); clearInterval(iv); };
  }
  if(k==="silver"){
    const BPM=128, beat=60/BPM, bar=beat*4; let bi=0;
    const ch=[[294,370,440],[247,311,392],[262,330,415],[311,392,494]];
    const lead=[440,494,587,494,440,523,587,659];
    const bass=[147,123,131,156];
    const iv=setInterval(()=>{ if(!alive) return; const t=bi*bar;
      for(let b=0;b<4;b++){ kick(t+b*beat,.17); hat(t+b*beat+beat/2,.035); if(b%2===1) hat(t+b*beat,.02); }
      snare(t+beat,.06); snare(t+3*beat,.06);
      ch[bi%4].forEach(f=>tone(f,t,.4,"sawtooth",.026));
      tone(bass[bi%4],t,bar*.95,"sawtooth",.05);
      for(let a=0;a<8;a++) tone(lead[a],t+a*beat/2,.2,"square",.02);
      bi++;
    },bar*1000);
    return ()=>{ stopAll(); clearInterval(iv); };
  }
  if(k==="gold"){
    drone(c,41,12,.06);
    const ost=[294,311,294,330,294,349,330,311]; let i=0;
    const iv=setInterval(()=>{ if(!alive) return; const n=ost[i%8]; i++;
      tone(n,0,.4,"sawtooth",.055); pad(c,n/2,0,.8,.026,1100);
      if(i%8===0){ braaam(0,.14); kick(0,.18); }
      if(i%8===4){ kick(0,.14); }
      if(i%8===2||i%8===6){ snare(0,.05); hat(0,.025); }
    },340);
    const iv2=setInterval(()=>{ if(!alive) return; braaam(0,.07); },5100);
    const iv3=setInterval(()=>{ if(!alive) return; sfxHeart(); },900);
    const iv4=setInterval(()=>{ if(!alive) return; pad(c,123,0,2.2,.02,420); pad(c,147,0,2.2,.014,420); },2700);
    return ()=>{ stopAll(); clearInterval(iv); clearInterval(iv2); clearInterval(iv3); clearInterval(iv4); };
  }
  drone(c,37,14,.07); drone(c,44,14,.045);
  const chord=[[110,131],[116,138],[123,147],[131,156]]; let ci2=0; let speed=760;
  let ivC=null;
  const ivB=setInterval(()=>{ if(!alive) return; braaam(0,.16); impact(0,.08); },4300);
  const ivH=setInterval(()=>{ if(!alive) return; sfxHeart(); },560);
  const ivEsc=setInterval(()=>{ if(!alive){ clearInterval(ivEsc); return; } speed=Math.max(300,speed-60); if(ivC) clearInterval(ivC);
    ivC=setInterval(()=>{ if(!alive) return; const ch=chord[ci2%4]; ci2++;
      pad(c,ch[0],0,1.3,.032,560); pad(c,ch[1],0,1.3,.02,560);
      kick(0,.2); if(ci2%2===0) snare(0,.045);
      tone(ch[0]*4,0,.25,"sawtooth",.012);
    },speed);
  },4000);
  const ivS=setInterval(()=>{ if(!alive) return; shep(R()*1.2,.05); },2300);
  return ()=>{ stopAll(); clearInterval(ivC); clearInterval(ivB); clearInterval(ivH); clearInterval(ivEsc); clearInterval(ivS); };
}