// components/Pack — extrait du mono-fichier App.jsx (refacto module), code inchangé
import { useState, useEffect, useRef } from "react";
import { R } from "../lib/rng.js";
import { COUNTRY_OF, FLAG_OF, KIT_OF, LEAGUES, SHIRT_OF } from "../data/clubs.js";
import { NAT_OF_NAME, natOf, playerById, rarity } from "../data/players.js";
import { Bdg, PlayerFace } from "./Faces.jsx";
import { braaam, crowdApplause, crowdMurmur, crowdOhh, impact, out, sfxCurtain, sfxPack, sfxRarity, sfxReveal, startStress } from "../audio/audio.js";

export const STEP_DELAY = { bronze:1400, silver:1900, gold:2500, icon:3200 };
export function PackOverlay({ packIds, onDone }){
  const [cards] = useState(()=>packIds.map(playerById));
  const [step, setStep] = useState(-1);
  const [ci, setCi] = useState(0);
  const [confirmed, setConfirmed] = useState(false);
  const timers = useRef([]);
  useEffect(()=>()=>{ timers.current.forEach(clearTimeout); if(stressRef.current){ stressRef.current(); stressRef.current=null; } if(murmurRef.current){ murmurRef.current(); murmurRef.current=null; } if(AC){ try{ AC.suspend(); }catch(e){} } }, []);
  const card = cards[ci];
  const rar = card ? rarity(card.rating) : null;
  const nat = card ? natOf(card.name, card.club.lg) : null;
  const natName = card ? (NAT_OF_NAME[nat] || COUNTRY_OF[card.club.lg]) : null;
  const remaining = cards.length - (ci + (step>=5?1:0));
  const isLast = ci === cards.length-1;
  const [ws, setWs] = useState("trem");
  const stressRef = useRef(null); const murmurRef = useRef(null);
  useEffect(()=>{
    if(step===0 && rar){
      if(stressRef.current){ stressRef.current(); stressRef.current=null; }
      stressRef.current = startStress(rar.k);
      return;
    }
    if(step>=1 && step<=4 && rar && !stressRef.current){ stressRef.current = startStress(rar.k); return; }
    if(step>=5 && stressRef.current){ stressRef.current(); stressRef.current=null; }
  },[step,ci]);
  function startWalkout(){
    crowdOhh(); sfxCurtain(); if(rar.k==="icon"){ impact(0,.12); braaam(0,.18); }
    setWs("opening");
    if(rar.k==="icon"){
      timers.current.push(setTimeout(()=>{ setWs("silhouette"); murmurRef.current=crowdMurmur(); },1600));
      timers.current.push(setTimeout(()=>{ setWs("spot"); },7600));
      timers.current.push(setTimeout(()=>{ setWs("crown"); braaam(0,.2); impact(0,.09); },11000));
      timers.current.push(setTimeout(()=>{ if(murmurRef.current){ murmurRef.current(); murmurRef.current=null; } setWs("trem"); braaam(0,.22); impact(0,.1); crowdApplause(); setStep(1); runSteps(); },15000));
    } else {
      timers.current.push(setTimeout(()=>{ setWs("walk"); murmurRef.current=crowdMurmur(); },1300));
      timers.current.push(setTimeout(()=>{ if(murmurRef.current){ murmurRef.current(); murmurRef.current=null; } setWs("trem"); setStep(1); runSteps(); },4400));
    }
  }
  function nextStage(){
    if(step===-1){ sfxPack(); sfxRarity(rar?rar.k:"bronze"); setStep(0); return; }
    if(step===0){ if(rar&&(rar.k==="gold"||rar.k==="icon")){ if(ws==="trem") startWalkout(); return; } if(!confirmed){ sfxCurtain(); setStep(1); runSteps(); } return; }
    if(step>=5){ if(stressRef.current){ stressRef.current(); stressRef.current=null; } if(ci<cards.length-1){ const nc=cards[ci+1]; sfxRarity(nc?rarity(nc.rating).k:"bronze"); setCi(ci+1); setStep(0); setConfirmed(false);} else onDone(); return; }
  }
  function runSteps(){
    const t = STEP_DELAY[rar.k];
    timers.current.push(setTimeout(()=>{ setStep(2); }, t));
    timers.current.push(setTimeout(()=>{ setStep(3); }, t+700));
    timers.current.push(setTimeout(()=>{ setStep(4); }, t+1400));
    timers.current.push(setTimeout(()=>{ setStep(5); sfxReveal(rar.k); if(rar.k==="gold"||rar.k==="icon") crowdApplause(); }, t+2100));
    setConfirmed(true);
  }
  if(step===-1){
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/85 backdrop-blur-sm">
        <style>{`@keyframes packpulse{0%,100%{transform:scale(1) rotate(-2deg)}50%{transform:scale(1.15) rotate(2deg)}}
@keyframes sparkle{0%,100%{transform:scale(1);opacity:.4}50%{transform:scale(1.5);opacity:1}}
@keyframes blinkfast{0%,100%{opacity:1}50%{opacity:.35}}`}</style>
        <div className="text-[84px] cursor-pointer" style={{animation:"packpulse 1.2s ease-in-out infinite",color:"#fbbf24"}} onClick={nextStage}>★</div>
        <div className="flex gap-3 mt-2 text-2xl">
          <span style={{animation:"sparkle 1.2s ease-in-out infinite"}}>★</span>
          <span style={{animation:"sparkle 1.2s ease-in-out .2s infinite"}}>★</span>
          <span style={{animation:"sparkle 1.2s ease-in-out .4s infinite"}}>★</span>
        </div>
        <div className="mt-4 text-3xl font-black" style={{background:"linear-gradient(90deg,#fde68a,#f59e0b,#fde68a)",WebkitBackgroundClip:"text",color:"transparent"}}>JOUEURS MYSTÈRE</div>
        <div className="text-sm text-white/60">QUI ATTENDENT DE RÉVÉLER</div>
        <div className="mt-6 text-white font-bold" style={{animation:"blinkfast .9s ease-in-out infinite"}}> CLIQUE POUR OUVRIR</div>
      </div>
    );
  }
  if(step===0){
    if(rar && (rar.k==="gold"||rar.k==="icon")){
      const open = ws!=="trem";
      const ICON = rar.k==="icon";
      return (
        <div style={{animation: ICON ? "shk .5s linear infinite" : "none"}} className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black cursor-pointer overflow-hidden" onClick={()=>{ if(ws==="trem") startWalkout(); }}>
          <style>{`@keyframes spotL{0%,100%{transform:rotate(-16deg)}50%{transform:rotate(15deg)}}
@keyframes spotR{0%,100%{transform:rotate(16deg)}50%{transform:rotate(-15deg)}}
@keyframes shk{0%,100%{transform:translate(0,0)}25%{transform:translate(-3px,2px)}50%{transform:translate(3px,-2px)}75%{transform:translate(-2px,-3px)}}
@keyframes ltn{0%,92%,100%{opacity:0}93%{opacity:1}94%{opacity:0}95%{opacity:.9}97%{opacity:0}}
@keyframes emberup{0%{transform:translateY(0);opacity:.9}100%{transform:translateY(-70vh);opacity:0}}
@keyframes haloPulse{0%,100%{opacity:.5;transform:scale(1)}50%{opacity:1;transform:scale(1.18)}}
@keyframes tremble{0%,100%{transform:translate(0,0) rotate(0deg)}10%{transform:translate(-2px,1px) rotate(-1deg)}20%{transform:translate(2px,-1px) rotate(1deg)}30%{transform:translate(-3px,2px) rotate(-1.5deg)}40%{transform:translate(3px,-2px) rotate(1.5deg)}50%{transform:translate(-2px,3px) rotate(-1deg)}60%{transform:translate(2px,-3px) rotate(1deg)}70%{transform:translate(-4px,1px) rotate(-2deg)}80%{transform:translate(4px,2px) rotate(2deg)}90%{transform:translate(-1px,-2px) rotate(-1deg)}}
@keyframes glowp{0%,100%{opacity:.35}50%{opacity:1}}
@keyframes flckr{0%,100%{opacity:1}50%{opacity:.5}}
@keyframes walkin{0%{transform:translateX(-52vw) scale(.62)}100%{transform:translateX(0) scale(1)}}
@keyframes walkbob{0%,100%{transform:translateY(0) rotate(-1.5deg)}50%{transform:translateY(-8px) rotate(1.5deg)}}
@keyframes walkin6{0%{transform:translateX(-62vw) scale(.42)}100%{transform:translateX(0) scale(1)}}
@keyframes crowndrop{0%{transform:translateY(-90px);opacity:0}60%{transform:translateY(8px);opacity:1}100%{transform:translateY(0);opacity:1}}`}</style>
          {ICON && <div style={{position:"absolute",inset:0,background:"linear-gradient(160deg,#e9d5ff 0%,transparent 12%,transparent 88%,#7c3aed44 100%)",animation:"ltn 3.7s linear infinite",pointerEvents:"none"}}/>}
          {ICON && [0,1,2,3,4,5,6,7,8,9,10,11].map(i=>(<span key={i} style={{position:"absolute",bottom:-10,left:(i*8.3)+"%",width:i%3===0?5:3,height:i%3===0?5:3,borderRadius:"50%",background:i%4===0?"#e9d5ff":"#c084fc",boxShadow:"0 0 8px #c084fc",animation:"emberup "+(2.6+i*0.24)+"s linear "+(i*0.33)+"s infinite"}}/>))}
          {ICON && ws==="walk" && <div style={{position:"absolute",top:"8%",left:"50%",marginLeft:-90,width:180,height:180,borderRadius:"50%",background:"radial-gradient(circle, #c084fc55, transparent 70%)",filter:"blur(6px)",animation:"haloPulse 1.1s ease-in-out infinite"}}/>}
          {ICON && ws==="crown" && <div style={{position:"absolute",inset:0,background:"linear-gradient(160deg,#e9d5ff 0%,transparent 8%,transparent 92%,#7c3aed66 100%)",animation:"ltn 1.1s linear infinite",pointerEvents:"none"}}/>}
          <div style={{position:"absolute",top:-30,left:"22%",width:10,height:"65vh",background:"linear-gradient(180deg,"+rar.c1+"bb,transparent)",filter:"blur(3px)",transformOrigin:"top center",animation:"spotL 2.8s ease-in-out infinite"}}/>
          <div style={{position:"absolute",top:-30,right:"22%",width:10,height:"65vh",background:"linear-gradient(180deg,"+rar.c1+"bb,transparent)",filter:"blur(3px)",transformOrigin:"top center",animation:"spotR 2.8s ease-in-out infinite"}}/>
          <div style={{position:"absolute",bottom:0,width:"100%",height:"22vh",background:"radial-gradient(ellipse at 50% 0%, "+rar.c1+"33, transparent 70%)"}}/>
          <div style={{position:"absolute",top:0,left:0,width:"25%",height:"100%",background:"repeating-linear-gradient(90deg,#641414 0 12px,#8b1a1a 12px 24px)",boxShadow:"inset -40px 0 70px rgba(0,0,0,.75)",borderRight:"2px solid #450a0a",transform:open?"translateX(-104%)":"none",transition:"transform 1.25s cubic-bezier(.65,0,.35,1)"}}/>
          <div style={{position:"absolute",top:0,right:0,width:"25%",height:"100%",background:"repeating-linear-gradient(270deg,#641414 0 12px,#8b1a1a 12px 24px)",boxShadow:"inset 40px 0 70px rgba(0,0,0,.75)",borderLeft:"2px solid #450a0a",transform:open?"translateX(104%)":"none",transition:"transform 1.25s cubic-bezier(.65,0,.35,1)"}}/>
          {ws==="trem" && (
          <div className="relative flex flex-col items-center">
            <div className="text-sm font-black tracking-[.35em] mb-3" style={{color:rar.k==="icon"?"#e9d5ff":"#fde68a",animation:"flckr .55s ease-in-out infinite"}}>★ ★ ★</div>
            <div style={{width:190,height:252,borderRadius:14,background:"linear-gradient(160deg,#1c1917 0%,#3f3a35 60%,#1c1917 100%)",border:"2.5px solid "+rar.c1,boxShadow:"0 0 70px "+rar.c1+"aa, 0 0 140px "+rar.c1+"55",animation:"tremble .27s linear infinite"}} className="flex flex-col items-center justify-center gap-2">
              <div className="text-6xl font-black" style={{color:rar.c1,animation:"glowp .75s ease-in-out infinite"}}>?</div>
              <div className="text-3xl font-black text-white">???</div>
              <div className="text-xs font-bold text-white/50 tracking-widest">IDENTITÉ MASQUÉE</div>
            </div>
            <div className="mt-5 text-2xl font-black tracking-widest" style={{color:"#fff",textShadow:"0 0 22px "+rar.c1}}>{ICON?"UNE LÉGENDE SORT DES TÉNÈBRES…":"UN OR DÉBARQUE !"}</div>
            <div className="text-white/50 text-xs mt-1 tracking-widest">{ICON?"LE STADE RETIENT SON SOUFFLE…":"DERRIÈRE LE RIDEAU…"}</div>
          </div>
          )}
          {ws==="opening" && <div className="relative text-2xl font-black tracking-widest" style={{color:"#fff",textShadow:"0 0 22px "+rar.c1,animation:"flckr .4s ease-in-out infinite"}}>LE RIDEAU S'OUVRE…</div>}
          {ws==="walk" && (
          <div className="relative flex flex-col items-center">
            <div style={{position:"absolute",top:-46,width:130,height:220,background:"radial-gradient(ellipse at 50% 35%, "+rar.c1+"cc, transparent 70%)",filter:"blur(7px)"}}/>
            <div style={{animation:"walkin 2.4s cubic-bezier(.2,.7,.3,1) forwards"}} className="flex flex-col items-center">
              <div style={{animation:"walkbob .46s ease-in-out infinite", filter:"brightness(.05) blur(4px) contrast(.6)"}}><PlayerFace name={card.name} nat={nat} colors={KIT_OF[card.club.id]||card.club.colors} pattern={SHIRT_OF[card.club.id]||"solid"} size={150}/></div>
              <div style={{width:112,height:13,marginTop:-4,borderRadius:"50%",background:"radial-gradient(ellipse, rgba(0,0,0,.65), transparent 72%)"}}/>
            </div>
            <div className="mt-3 text-lg font-black tracking-widest" style={{color:rar.c1,textShadow:"0 0 18px "+rar.c1}}>{ICON?"LA LÉGENDE S'AVANCE…":"IL ENTRE SUR LA SCÈNE…"}</div>
          </div>
          )}
          {ws==="silhouette" && (
          <div className="relative flex flex-col items-center">
            <div style={{animation:"walkin6 6s ease-out forwards"}} className="flex flex-col items-center">
              <div style={{filter:"brightness(.05) blur(4px) contrast(.6)"}}><PlayerFace name={card.name} nat={nat} colors={KIT_OF[card.club.id]||card.club.colors} pattern={SHIRT_OF[card.club.id]||"solid"} size={130}/></div>
              <div style={{width:100,height:12,marginTop:-3,borderRadius:"50%",background:"radial-gradient(ellipse, rgba(0,0,0,.6), transparent 70%)"}}/>
            </div>
            <div className="mt-3 text-lg font-black tracking-widest" style={{color:rar.c1,textShadow:"0 0 18px "+rar.c1}}>UNE SILHOUETTE S'APPROCHE…</div>
          </div>
          )}
          {ws==="spot" && (
          <div className="relative flex flex-col items-center">
            <div style={{position:"absolute",top:-60,width:220,height:260,borderRadius:"50%",background:"radial-gradient(ellipse at 50% 40%, #c084fc66, transparent 70%)",filter:"blur(10px)",animation:"haloPulse 1.4s ease-in-out infinite"}}/>
            <div className="relative"><div style={{filter:"brightness(.045) blur(5px) contrast(.6)", transform:"scale(1.02)"}}><PlayerFace name={card.name} nat={nat} colors={KIT_OF[card.club.id]||card.club.colors} pattern={SHIRT_OF[card.club.id]||"solid"} size={165}/></div><span style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",fontSize:84,fontWeight:900,color:"#fde68a",textShadow:"0 0 26px rgba(251,191,36,.9)",animation:"flckr 1.1s ease-in-out infinite"}}>?</span></div>
            <div className="mt-4 text-xl font-black tracking-widest" style={{color:"#e9d5ff",textShadow:"0 0 18px "+rar.c1}}>LE SILENCE TOMBE…</div>
          </div>
          )}
          {ws==="crown" && (
          <div className="relative flex flex-col items-center">
            <div style={{position:"absolute",top:-60,width:240,height:280,borderRadius:"50%",background:"radial-gradient(ellipse at 50% 40%, #e9d5ff77, transparent 70%)",filter:"blur(10px)",animation:"haloPulse .8s ease-in-out infinite"}}/>
            <div style={{position:"absolute",top:-118,fontSize:64,color:"#fde68a",animation:"crowndrop 1s cubic-bezier(.2,.8,.3,1) forwards"}}>♛</div>
            <div className="relative"><div style={{filter:"brightness(.05) blur(5px) contrast(.6)", transform:"scale(1.02)"}}><PlayerFace name={card.name} nat={nat} colors={KIT_OF[card.club.id]||card.club.colors} pattern={SHIRT_OF[card.club.id]||"solid"} size={165}/></div><span style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",fontSize:84,fontWeight:900,color:"#e9d5ff",textShadow:"0 0 26px rgba(232,121,249,.9)",animation:"flckr 1.1s ease-in-out infinite"}}>?</span></div>
            <div className="mt-4 text-2xl font-black tracking-widest" style={{color:"#e9d5ff",textShadow:"0 0 24px "+rar.c1}}>LA LÉGENDE SE DÉVOILE…</div>
          </div>
          )}
          {ws==="trem" ? <div/> : <div className="absolute bottom-5" style={{width:12,height:12,borderRadius:"50%",background:rar.c1,boxShadow:"0 0 18px "+rar.c1,animation:"flckr 1.1s ease-in-out infinite"}}/>}
        </div>
      );
    }
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 cursor-pointer" onClick={nextStage}>
        <style>{`@keyframes rarepulse{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}
@keyframes floatp{0%{transform:translateY(0);opacity:1}100%{transform:translateY(-90px);opacity:0}}`}</style>
        <div className="text-[90px]" style={{animation:"rarepulse .7s ease-in-out infinite", filter:"drop-shadow(0 0 30px "+rar.c1+")"}}>{rar.medal}</div>
        <div className="mt-2 text-4xl font-black tracking-widest" style={{color:rar.c1, textShadow:"0 0 24px "+rar.c1}}>{rar.label}</div>
        <div className="flex gap-2 mt-6">
          {[0,1,2,3,4,5,6,7].map(i=>(<span key={i} className="w-2 h-2 rounded-full" style={{background:rar.c1, animation:"floatp 1.1s linear "+(i*0.14)+"s infinite"}}/>))}
        </div>
        <div className="mt-8 text-xs text-white/40">CLIQUE POUR RÉVÉLER</div>
      </div>
    );
  }
  const lg = card ? (LEAGUES.find(l=>l.id===card.club.lg) || {flag:(FLAG_OF[card.club.lg]||""), name:(COUNTRY_OF[card.club.lg]||"Autres")}) : null;
  const stage = s => step>=s;
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 p-4" onClick={nextStage}>
      <style>{`@keyframes fadein{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@keyframes slideL{from{opacity:0;transform:translateX(-46px)}to{opacity:1;transform:none}}
@keyframes slideR{from{opacity:0;transform:translateX(46px)}to{opacity:1;transform:none}}
@keyframes popIn{0%{opacity:0;transform:scale(.4)}70%{transform:scale(1.15)}100%{opacity:1;transform:scale(1)}}
@keyframes flipin{from{opacity:0;transform:rotateY(90deg)}to{opacity:1;transform:none}}`}</style>
      {/* pastilles */}
      <div className="absolute top-4 flex gap-1.5">
        {cards.map((_,i)=>(<span key={i} className="w-2.5 h-2.5 rounded-full" style={{background: i<ci ? rarity(cards[i].rating).c1 : i===ci ? "#f59e0b" : "#ffffff22" }}/>))}
      </div>
      {/*  OR/ICÔNE : LA CARTE SE CONSTRUIT élément par élément — BRONZE/ARGENT : écrans séparés comme avant */}
      {(rar.k==="gold"||rar.k==="icon") ? (
      <div style={{minHeight:310, width:270}} className="flex flex-col items-center justify-center">
        <div style={{background:rar.bg, border:"2.5px solid "+rar.c1, boxShadow:"0 0 46px "+rar.c1+"66", padding:16, borderRadius:18}} className="flex flex-col items-center gap-2 w-full">
          {step>=1 && (
          <div className="flex items-center gap-3 w-full" style={{animation:"slideL .5s ease"}}>
            <span className="text-4xl"><Bdg id={card.club.id} size={34}/></span>
            <div className="flex-1">
              <div className="font-black text-white leading-tight text-lg" style={{textShadow:"0 1px 3px #000"}}>{card.club.club}</div>
              <div className="text-[11px] text-white/75">{lg.flag} {lg.name}</div>
            </div>
          </div>
          )}
          {step>=2 && (
          <div className="flex items-center gap-2 w-full justify-center mt-1" style={{animation:"slideR .5s ease"}}>
            <span className="text-4xl leading-none">{nat}</span>
            <span className="font-black text-white text-lg" style={{textShadow:"0 1px 3px #000"}}>{natName}</span>
          </div>
          )}
          {step>=3 && (
          <div className="mt-1" style={{animation:"popIn .45s ease"}}>
            <span className="px-3 py-1 rounded-full font-black text-sm" style={{background:"#00000055",color:"#fff",border:"1.5px solid "+rar.c1}}>{card.pos}</span>
          </div>
          )}
          {step>=4 && (
          <div className="my-1 text-center" style={{animation:"popIn .45s ease"}}>
            <div className="text-6xl font-black leading-none" style={{color:"#fff",textShadow:"0 0 28px "+rar.c1}}>{card.rating}</div>
            <div className="font-black text-xs tracking-[.25em]" style={{color:rar.c1}}>{rar.label} {rar.medal}</div>
          </div>
          )}
          {stage(5) && (
          <div className="w-full" style={{animation:"flipin .6s ease"}}>
            <div className="flex justify-center"><PlayerFace name={card.name} nat={nat} colors={KIT_OF[card.club.id]||card.club.colors} pattern={SHIRT_OF[card.club.id]||"solid"} size={100}/></div>
            <div className="text-center text-xl font-black text-white" style={{textShadow:"0 1px 3px #000"}}>{card.name}</div>
            <div className="flex justify-center mt-1"><span className="text-2xl">{rar.medal}</span></div>
          </div>
          )}
        </div>
      </div>
      ) : (
      <div style={{minHeight:280, width:"100%", maxWidth:340}} className="flex flex-col items-center justify-center gap-3">
        {step===1 && <div style={{animation:"fadein .5s ease"}} className="text-center">
          <div className="text-5xl"><Bdg id={card.club.id} size={42}/></div>
          <div className="text-2xl font-black text-white">{card.club.club}</div>
          <div className="text-white/70 text-sm">{lg.flag} {lg.name}</div>
        </div>}
        {step===2 && <div style={{animation:"fadein .5s ease"}} className="text-center">
          <div className="text-6xl leading-none">{nat}</div>
          <div className="text-xl font-black text-white mt-1">{natName}</div>
        </div>}
        {step===3 && <div style={{animation:"fadein .5s ease"}} className="text-center">
          <div className="text-3xl font-black text-white">{card.pos}</div>
        </div>}
        {step===4 && <div style={{animation:"fadein .5s ease"}} className="text-center">
          <div className="text-6xl font-black" style={{color:rar.c1, textShadow:"0 0 30px "+rar.c1}}>{card.rating}</div>
          <div className="text-lg font-black" style={{color:rar.c1}}>{rar.label} {rar.medal}</div>
        </div>}
        {stage(5) && <div style={{animation:"fadein .5s ease", width:240}} className="relative rounded-2xl overflow-hidden text-center" >
          <div style={{background:rar.bg, border:"2px solid "+rar.c1, boxShadow:"0 0 36px "+rar.c1+"88", padding:12}}>
            <div className="flex justify-center"><PlayerFace name={card.name} nat={nat} colors={KIT_OF[card.club.id]||card.club.colors} pattern={SHIRT_OF[card.club.id]||"solid"} size={100}/></div>
            <div className="text-lg font-black text-white mt-1" style={{textShadow:"0 1px 3px #000"}}>{card.name}</div>
            <div className="text-xs text-white/85">{nat} {natName}</div>
            <div className="flex justify-center mt-1"><span className="text-2xl">{rar.medal}</span></div>
          </div>
        </div>}
      </div>
      )}
      <div className="text-white/60 text-sm mb-2">{step>=5 ? (ci<cards.length-1 ? "CLIQUE POUR LA SUITE →" : "DERNIÈRE CARTE — CLIQUE POUR FINIR") : "CLIQUE POUR ACCÉLÉRER"}</div>
      {/* badge joueurs restants */}
      <div className="absolute top-4 right-4 px-3 py-1.5 rounded-full font-black text-xs"
        style={{background: isLast && card.rating>85 ? "linear-gradient(90deg,#dc2626,#f59e0b)" : "rgba(0,0,0,.55)", color:"#fff", border:"1px solid "+(isLast && card.rating>85 ? "#fca5a5" : "#ffffff44"),
        animation: isLast && card.rating>85 ? "rarepulse .8s ease-in-out infinite" : "none"}}>
        {remaining>1 ? remaining+"RESTANTS " : "DERNIÈRE !"}
      </div>
    </div>
  );
}