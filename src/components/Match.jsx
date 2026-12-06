// components/Match — extrait du mono-fichier App.jsx (refacto module), code inchangé
import { useState, useEffect, useRef } from "react";
import { R, ri } from "../lib/rng.js";
import { CLUBS, LEAGUES, clubOf } from "../data/clubs.js";
import { parseSquad, playerById } from "../data/players.js";
import { actx, crowdAmbient, crowdApplause, crowdHush, crowdRoar, crowdSwell, out, playStadiumChant, sfxReveal, threeWhistles, tone, warmChant, whistle } from "../audio/audio.js";
import { FORMATIONS, loadXIRaw, xiStrength } from "./Compo.jsx";
import { CAR_ROUNDS, DERBY_IDS, COIN_CUP, COIN_PL, COIN_UCL, CUP_FINAL_BONUS, EGRAD, ENAME, STADIUM_OF, UCL_FINAL_BONUS, UCL_QUAL_BONUS, UCL_ROUNDS, UCL_TOP8_BONUS, badgeOf, bossDrawOpp, bossStr, clampL, clubStrength, englishPool, euroComp, faRound, fanOf, goalsFor, nameOf, newCareer, nextMatch, pickScorer, plOpp, plRepair, poisson, predrawCup, shuffle, simCupRound, sortTable, stadiumOf, syncCupRounds, syncUcl, uclFix, uclGroupOpp, uclSimOthers, updEntry, cupName, derbyIds, STADIUMS, stadiumMult, standExtra } from "../game/engine.js";
import { Bdg } from "./Faces.jsx";
import { LegendModal } from "./Legend.jsx";
import { LeaguePicker } from "./LeaguePicker.jsx";
import { StadiumModal } from "./Stadium.jsx";
import { BallonCeremony } from "./Ballon.jsx";
import { makeQuiz } from "../data/quiz.js";

export function EuroDraw({u,onDone}){
  const [fl]=useState(()=>shuffle([].concat.apply([],[0,1,2,3].map(pi=>(u.bossFix||[]).filter(f=>Math.floor((u.teams||[]).indexOf(f.opp)/9)===pi)))));
  const [st,setSt]=useState(0);
  const [spin,setSpin]=useState(false);
  const [paper,setPaper]=useState(null);
  const potOf=f=>Math.floor((u.teams||[]).indexOf(f.opp)/9)+1;
  const draw=()=>{ if(spin||st>=8)return; setSpin(true); setTimeout(()=>{setSpin(false);setSt(s=>s+1);setPaper(fl[st]);sfxReveal("gold");},500); };
  useEffect(()=>{ if(!paper)return; const t=setTimeout(()=>setPaper(null),3000); return ()=>clearTimeout(t); },[paper]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/75">
      <div className="rounded-3xl p-4 max-w-md w-full text-center max-h-[92vh] overflow-y-auto" style={{background:EGRAD[u.comp],boxShadow:"0 0 60px rgba(0,0,0,.6)"}}>
        <div className="text-3xl mb-1" style={{color:"#fbbf24"}}>★</div>
        <div className="text-xl font-black text-white">TIRAGE AU SORT</div>
        <div className="text-[12px] font-black text-white/90 mt-1">{ENAME[u.comp][0]} {ENAME[u.comp][1]} · PHASE DE LIGUE</div>
        <div className="mt-3 rounded-2xl py-5 px-3 flex flex-col items-center justify-center bg-black/30 border border-white/15" style={{minHeight:"170px"}}>
          {paper?(
            <div className="-rotate-2 bg-white rounded-lg px-5 py-3" style={{boxShadow:"0 8px 24px rgba(0,0,0,.4)"}}>
              <div className="text-[9px] font-black text-slate-500 tracking-widest">CHAPEAU {potOf(paper)}</div>
              <div className="flex items-center gap-2" style={{color:"#1e1b4b"}}>
                <Bdg id={paper.opp} size={28}/>
                <div className="text-left">
                  <div className="text-sm font-black leading-tight">{nameOf(paper.opp)}</div>
                  <div className="text-[10px] font-black text-slate-500">{paper.home?"À DOMICILE":"À L'EXTÉRIEUR"}</div>
                </div>
              </div>
            </div>
          ):st>=8?(
            <div>
              <div className="text-[10px] font-black text-amber-300 tracking-widest mb-2">RÉCAPITULATIF DE LA PHASE DE LIGUE</div>
              <div className="grid gap-1.5 text-left">
                {(u.bossFix||[]).map((f,i)=>(
                  <div key={f.opp} className="rounded-xl px-3 py-1.5 flex items-center gap-1.5 bg-black/30 border border-white/15">
                    <span className="text-[9px] font-black text-white/60">J{i+1}·C{potOf(f)}</span>
                    <Bdg id={f.opp} size={16}/><span className="flex-1 truncate text-[12px] font-black text-white">{nameOf(f.opp)}</span><span className="text-[10px] text-white/70">{f.home?"DOM":"EXT"}</span>
                  </div>))}
              </div>
              <button onClick={onDone} className="mt-3 px-6 py-2 rounded-full font-black text-sm bg-white" style={{color:"#1e1b4b",boxShadow:"0 4px 14px rgba(0,0,0,.3)"}}>C'EST PARTI ! </button>
            </div>
          ):(
            <div>
              <button onClick={draw} className={"text-6xl"+(spin?"animate-spin":"animate-bounce")}>{"?"}</button>
              <div className="text-[10px] font-black text-white/80 mt-1">{spin?"TIRAGE…":st===0?"APPUIE SUR LA BOULE !":"BOULE SUIVANTE ("+st+"/8)"}</div>
              {st===0&&<div className="text-[9px] font-bold text-white/50 mt-2">4 chapeaux · 2 adversaires chacun · 8 matchs</div>}
            </div>
          )}
        </div>
      </div>
    </div>);
}

export const ZONES=[...Array(12).keys()].map(i=>({id:i}));
export function adjOf(z){const r=Math.floor(z/4),c=z%4,a=[];if(c>0)a.push(z-1);if(c<3)a.push(z+1);if(r>0)a.push(z-4);if(r<2)a.push(z+4);return a;}
export function distZ(a,b){return Math.abs(Math.floor(a/4)-Math.floor(b/4))+Math.abs(a%4-b%4);}
export function shotOutcome(z,g){ const d=distZ(z,g); const pg=d===0?0.10:(d===1?0.35:(d===2?0.65:0.95)); return R()<pg; }
export function cpuDive(){ const r=R(); if(r<0.42) return [0,3,8,11][ri(4)]; return ri(12); }
export function oppShot(){ return (R()<0.60?[0,3,8,11][ri(4)]:ri(12)); }
export function CFBar({zone,width,attack,onStop}){
  const [p,setP]=useState(0);
  const pRef=useRef(0);
  const dir=useRef(1);
  useEffect(()=>{let raf;let last=performance.now();const loop=(now)=>{const dt=Math.min(0.05,(now-last)/1000);last=now;let n=pRef.current+dir.current*106*dt;if(n>=100){dir.current=-1;n=100;}if(n<=0){dir.current=1;n=0;}pRef.current=n;setP(n);raf=requestAnimationFrame(loop);};raf=requestAnimationFrame(loop);return ()=>cancelAnimationFrame(raf);},[]);
  return (
    <div>
      <div className="relative rounded-lg overflow-hidden" style={{height:"30px",background:"rgba(0,0,0,.5)",border:"1px solid rgba(255,255,255,.3)"}}>
        <div className="absolute top-0 h-full" style={{left:zone+"%",width:width+"%",background:"linear-gradient(90deg,#065f46,#10b981,#065f46)",boxShadow:"0 0 12px rgba(16,185,129,.7)"}}/>
        <div className="absolute top-0 h-full rounded" style={{left:(p-2)+"%",width:"4px",background:"#fff",boxShadow:"0 0 8px #fff"}}/>
      </div>
      <div className="text-[9px] font-bold text-white/50 mt-1 text-center">Arrête la barre dans la zone verte !</div>
      <button onPointerDown={(ev)=>{ev.preventDefault();onStop(pRef.current>=zone&&pRef.current<=zone+width);}} className="w-full mt-2 py-2 rounded-full font-black text-sm text-white transition-transform active:scale-95" style={{background:attack?"linear-gradient(90deg,#b45309,#f59e0b)":"linear-gradient(90deg,#1d4ed8,#3b82f6)",boxShadow:"0 0 14px rgba(0,0,0,.4)",touchAction:"manipulation"}}>{attack?"FRAPPER MAINTENANT !":"PLONGER MAINTENANT !"}</button>
    </div>
  );
}
export function HeadBall({zone,attack,onHit}){
  const [p,setP]=useState(0);
  const pRef=useRef(0);
  const dir=useRef(1);
  useEffect(()=>{let raf;let last=performance.now();const loop=(now)=>{const dt=Math.min(0.05,(now-last)/1000);last=now;let n=pRef.current+dir.current*91*dt;if(n>=100){dir.current=-1;n=100;}if(n<=0){dir.current=1;n=0;}pRef.current=n;setP(n);raf=requestAnimationFrame(loop);};raf=requestAnimationFrame(loop);return ()=>cancelAnimationFrame(raf);},[]);
  return (
    <div>
      <style>{`@keyframes ballobj{0%{transform:scale(.7)}50%{transform:scale(1.25)}100%{transform:scale(.7)}}`}</style>
      <div className="relative rounded-lg overflow-hidden" style={{height:"56px",background:"linear-gradient(180deg,#0a5c2e 0%,#0a7a3a 55%,#064e22 100%)",border:"1px solid rgba(255,255,255,.25)",boxShadow:"inset 0 0 24px rgba(0,0,0,.5)"}}>
        <div className="absolute inset-x-0 bottom-0 h-[14px]" style={{background:"repeating-linear-gradient(90deg,rgba(255,255,255,.08) 0 8px,transparent 8px 16px)"}}/>
        <div className="absolute top-1.5 h-[calc(100%-14px)] rounded-lg" style={{left:zone+"%",width:"26%",background:"linear-gradient(180deg,rgba(251,191,36,.15),rgba(251,191,36,.4))",border:"2px dashed rgba(251,191,36,.8)",boxShadow:"0 0 14px rgba(251,191,36,.35)"}}><span className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-amber-300">ZONE</span></div>
        <div className="absolute text-[22px]" style={{left:(p-2)+"%",top:"8px",color:"#fff",textShadow:"0 3px 8px rgba(0,0,0,.6)",animation:"ballobj .9s ease-in-out infinite"}}>●</div>
      </div>
      <div className="text-[9px] font-bold text-white/50 mt-1 text-center">{attack?"Le centre arrive… tête le ballon dans la ZONE !":"Le centre arrive… place ton crâne au bon endroit !"} (il ralentit jamais )</div>
      <button onPointerDown={(ev)=>{ev.preventDefault();onHit(pRef.current>=zone&&pRef.current<=zone+26);}} className="w-full mt-2 py-2 rounded-full font-black text-sm text-white transition-transform active:scale-95" style={{background:attack?"linear-gradient(90deg,#dc2626,#f59e0b)":"linear-gradient(90deg,#0e7490,#22d3ee)",boxShadow:"0 0 16px rgba(0,0,0,.45)",touchAction:"manipulation"}}>{attack?"TÊTE MAINTENANT !":"MARQUER AU POINT DE TÊTE !"}</button>
    </div>
  );
}
export function PensGame({oppId,onDone}){
  const [round,setRound]=useState(0);
  const [my,setMy]=useState([]);
  const [op,setOp]=useState([]);
  const [phase,setPhase]=useState("intro");
  const [last,setLast]=useState(null);
  const preRef=useRef({dive:cpuDive(),shot:oppShot()});
  const myG=my.filter(Boolean).length, opG=op.filter(Boolean).length;
  const nameOpp=nameOf(oppId);
  function decided(){
    const r=Math.min(my.length,op.length);
    if(r>=5 && myG!==opG) return myG>opG?0:1;
    if(my.length===op.length && my.length>5 && myG!==opG) return myG>opG?0:1;
    return null;
  }
  useEffect(()=>{ if(phase==="intro"){ const t=setTimeout(()=>setPhase("shoot"),1200); return ()=>clearTimeout(t); } },[phase]);
  function userShoot(z){
    const dive=preRef.current.dive; const goal=shotOutcome(z,dive);
    setLast({mine:true,goal:goal,shot:z,dive:dive});
    const nm=!goal; setMy(m=>m.concat([goal]));
    preRef.current={dive:cpuDive(),shot:oppShot()};
    setPhase("msg");
    setTimeout(()=>setPhase("save"),1400);
  }
  function userDive(z){
    const shot=preRef.current.shot; const goal=shotOutcome(shot,z);
    setLast({mine:false,goal:goal,shot:shot,dive:z});
    setOp(o=>o.concat([goal]));
    preRef.current={dive:cpuDive(),shot:oppShot()};
    setPhase("msg");
    setTimeout(()=>{ const d=decided(); if(d!==null){ setPhase("over"); } else { setRound(r=>r+1); setPhase("shoot"); } },1400);
  }
  if(phase==="over"){
    const w=decided();
    return (
      <div className="mt-2 rounded-xl p-4 text-center" style={{background:w===0?"linear-gradient(160deg,#b45309,#fbbf24)":"linear-gradient(160deg,#0f172a,#334155)",border:"2px solid rgba(255,255,255,.4)"}}>
        <div className="text-3xl font-black text-white">{w===0?"TAB GAGNÉS !":"TAB PERDUS…"}</div>
        <div className="text-lg font-black text-white mt-1">{myG} - {opG}</div>
        <button onClick={()=>onDone(w===0?{w:0,ph:myG,pa:opG}:{w:1,ph:myG,pa:opG})} className="mt-3 px-6 py-2.5 rounded-full font-black text-sm text-white" style={{background:"linear-gradient(90deg,#dc2626,#f59e0b)",boxShadow:"0 0 20px rgba(245,158,11,.5)"}}>CONTINUER </button>
      </div>
    );
  }
  const dots=(arr,n)=>[...Array(n).keys()].map(i=>(<span key={i} className="text-lg">{i<arr.length?(arr[i]?"●":"✕"):"○"}</span>));
  return (
    <div className="mt-2 rounded-xl p-3" style={{background:"linear-gradient(160deg,rgba(0,0,0,.62),rgba(15,23,42,.85))",border:"1px solid #fbbf24"}}>
      <div className="text-center text-[11px] font-black text-amber-300 tracking-widest"> SÉANCE DE TIRS AU BUT — ROUND {Math.max(1,Math.min(my.length,op.length)+1)}{Math.min(my.length,op.length)>=5?"(MORT SUBITE)":""}</div>
      <div className="flex items-center justify-center gap-3 mt-2 text-center">
        <div><div className="text-[10px] font-black text-white/70">FC GAB</div><div className="text-xl font-black text-emerald-300">{myG}</div><div>{dots(my,Math.max(5,my.length))}</div></div>
        <div className="text-2xl font-black text-white/40">—</div>
        <div><div className="text-[10px] font-black text-white/70">{nameOpp.toUpperCase()}</div><div className="text-xl font-black text-red-300">{opG}</div><div>{dots(op,Math.max(5,op.length))}</div></div>
      </div>
      {last&&phase==="msg"&&(
        <div className="mt-2 text-center text-sm font-black" style={{color:last.goal?(last.mine?"#fbbf24":"#f87171"):"#34d399"}}>
          {last.mine?("TON TIR : "+(last.goal?"BUT !":"arrêté par le gardien !")):("FRAPPE DE "+nameOpp.toUpperCase()+" : "+(last.goal?"BUT…":"ARRÊTÉ PAR TON GARDIEN !"))}
        </div>
      )}
      {(phase==="shoot"||phase==="save")&&(
        <div>
          <div className="text-center text-[11px] font-black mt-2" style={{color:phase==="shoot"?"#fbbf24":"#38bdf8",textShadow:"0 1px 6px rgba(0,0,0,.6)"}}>{phase==="shoot"?("TON TOUR — choisis ta zone de frappe !"):("FRAPPE ADVERSE — choisis où plonger !")}</div>
          <div className="mt-2 rounded-xl p-2.5 relative" style={{border:"6px solid #f8fafc",borderTopWidth:"7px",borderBottom:"none",borderRadius:"12px 12px 5px 5px",background:"rgba(0,0,0,.45)"}}>
            <div className="absolute -top-0.5 left-1/2 -translate-x-1/2 text-[9px] font-black text-white/50 tracking-widest">— LA CAGE —</div>
            <div className="grid grid-cols-4 gap-1.5">
              {ZONES.map(z=>(<button key={z.id} onPointerDown={(ev)=>{ev.preventDefault(); if(phase==="shoot")userShoot(z.id); else userDive(z.id);}} className="rounded-md transition-all active:scale-90 hover:brightness-125 flex items-center justify-center" style={{height:"42px",background:phase==="shoot"?"rgba(251,191,36,.13)":"rgba(59,130,246,.15)",border:"1px solid rgba(255,255,255,.35)",touchAction:"manipulation"}}><span className="text-white/45 text-[9px] font-black">{phase==="shoot"?"●":"✕"}</span></button>))}
            </div>
          </div>
          <div className="text-[9px] font-bold text-white/50 text-center mt-1">{phase==="shoot"?"Le gardien a déjà choisi son côté (sans savoir où tu vises) !":"Le tireur a déjà choisi sa zone (sans savoir où tu plonges) !"}</div>
        </div>
      )}
      {phase==="intro"&&<div className="mt-3 text-center text-sm font-black text-amber-300 animate-pulse">Les deux équipes se placent… </div>}
    </div>
  );
}
export function drawSuspense(){
  const c=actx(); if(!c) return null; try{
    const o=c.createOscillator(); o.type="sawtooth"; o.frequency.setValueAtTime(70,c.currentTime); o.frequency.linearRampToValueAtTime(160,c.currentTime+2.6);
    const of=c.createBiquadFilter(); of.type="lowpass"; of.frequency.value=500;
    const og=c.createGain(); og.gain.setValueAtTime(0.0001,c.currentTime); og.gain.exponentialRampToValueAtTime(0.08,c.currentTime+0.4); og.gain.setValueAtTime(0.08,c.currentTime+2.2); og.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+2.7);
    o.connect(of); of.connect(og); og.connect(out(c)); o.start(); o.stop(c.currentTime+2.75);
    const o2=c.createOscillator(); o2.type="sine"; o2.frequency.setValueAtTime(71.5,c.currentTime); o2.frequency.linearRampToValueAtTime(163,c.currentTime+2.6);
    const og2=c.createGain(); og2.gain.setValueAtTime(0.0001,c.currentTime); og2.gain.exponentialRampToValueAtTime(0.05,c.currentTime+0.5); og2.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+2.7);
    o2.connect(og2); og2.connect(out(c)); o2.start(); o2.stop(c.currentTime+2.75);
    const iv=setInterval(()=>{ tone(1400+R()*600,0,.05,"square",.04); },180);
    return ()=>{ clearInterval(iv); };
  }catch(e){ return null; }
}
export function DrawModal({pool,onDone}){
  const [st,setSt]=useState("spin");
  const [opp]=useState(()=>pool[Math.floor(R()*pool.length)]);
  useEffect(()=>{ if(st!=="spin")return; const stop=drawSuspense(); const t=setTimeout(()=>setSt("done"),2600); return ()=>{ clearTimeout(t); if(stop)stop(); }; },[st]);
  useEffect(()=>{ if(st==="done"){ tone(523,0,.5,"sawtooth",.14); tone(659,.1,.55,"sine",.12); tone(784,.2,.7,"triangle",.1); } },[st]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80">
      <div className="w-full max-w-sm rounded-2xl p-6 text-center relative overflow-hidden" style={{background:"linear-gradient(180deg,#1e1b4b,#312e81 60%,#7f1d1d)",border:"2px solid rgba(255,255,255,.25)",boxShadow:"0 20px 60px rgba(0,0,0,.7)"}}>
        <style>{`@keyframes drawspin{0%{transform:rotate(0) scale(1)}50%{transform:rotate(200deg) scale(1.1)}100%{transform:rotate(720deg) scale(1)}}\n@keyframes drawglow{0%,100%{box-shadow:0 0 18px rgba(251,191,36,.5)}50%{box-shadow:0 0 40px rgba(251,191,36,.95)}}\n@keyframes drawpop{0%{transform:scale(.2);opacity:0}55%{transform:scale(1.2)}100%{transform:scale(1);opacity:1}}`}</style>
        <div className="text-[11px] font-black text-white/70 tracking-widest"> TIRAGE AU SORT</div>
        <div className="my-5 flex justify-center">
          <div className="relative flex items-center justify-center rounded-full" style={{width:"96px",height:"96px",background:"radial-gradient(circle at 32% 28%,#fff 8%,#fbbf24 40%,#b45309 100%)",animation:st==="spin"?"drawspin 2.5s cubic-bezier(.4,0,.6,1) infinite":"drawglow 1.2s ease-in-out infinite"}}>
            {st==="spin"?<span className="text-4xl select-none">{"?"}</span>:<span className="text-4xl" style={{animation:"drawpop .5s ease-out"}}>{<Bdg id={opp} size={34}/>}</span>}
          </div>
        </div>
        {st==="spin"?(
          <div className="text-sm font-black text-amber-300 animate-pulse">La boule tourne… </div>
        ):(
          <div>
            <div className="text-lg font-black text-white" style={{animation:"drawpop .5s ease-out"}}>{nameOf(opp).toUpperCase()}</div>
            <div className="text-[11px] font-bold text-white/60 mt-1">Ton adversaire est désigné !</div>
            <button onClick={()=>onDone(opp)} className="mt-4 px-6 py-2.5 rounded-full font-black text-sm" style={{background:"linear-gradient(90deg,#dc2626,#f59e0b)",color:"#fff",boxShadow:"0 0 20px rgba(245,158,11,.5)"}}> C'EST PARTI !</button>
          </div>
        )}
      </div>
    </div>
  );
}
export const LIVE_KEY="paniniLive_v1";
export function CupDrawShow({cupKey,cup,roundName,name,onClose}){
  const [st,setSt]=useState("spin");
  const opp=bossDrawOpp(cup);
  useEffect(()=>{ if(st!=="spin")return; const stop=drawSuspense(); const t=setTimeout(()=>setSt("done"),2600); return ()=>{ clearTimeout(t); if(stop)stop(); }; },[st]);
  useEffect(()=>{ if(st==="done"){ tone(523,0,.5,"sawtooth",.14); tone(659,.1,.55,"sine",.12); tone(784,.2,.7,"triangle",.1); } },[st]);
  const nd=cup&&cup.nextDraw;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 overflow-y-auto bg-black/[.85]">
      <div className="w-full max-w-md rounded-2xl p-4 relative my-auto" style={{background:"linear-gradient(180deg,#1e1b4b,#312e81 60%,#7f1d1d)",border:"2px solid rgba(251,191,36,.5)",boxShadow:"0 0 50px rgba(251,191,36,.25)"}}>
        <style>{`@keyframes drawspin{0%{transform:rotate(0) scale(1)}50%{transform:rotate(200deg) scale(1.1)}100%{transform:rotate(720deg) scale(1)}}\n@keyframes drawglow{0%,100%{box-shadow:0 0 18px rgba(251,191,36,.5)}50%{box-shadow:0 0 40px rgba(251,191,36,.95)}}\n@keyframes drawpop{0%{transform:scale(.2);opacity:0}55%{transform:scale(1.2)}100%{transform:scale(1);opacity:1}}`}</style>
        <div className="text-center text-[11px] font-black text-amber-300 tracking-widest"> TIRAGE AU SORT</div>
        <div className="text-center text-lg font-black text-white mt-0.5">{name||(cupKey==="car"?"CARABAO CUP":cupKey==="ucl"?ENAME[cup.comp][1]:"FA CUP")} · {roundName.toUpperCase()}</div>
        <div className="my-4 flex justify-center">
          <div className="relative flex items-center justify-center rounded-full" style={{width:"96px",height:"96px",background:"radial-gradient(circle at 32% 28%,#fff 8%,#fbbf24 40%,#b45309 100%)",animation:st==="spin"?"drawspin 2.5s cubic-bezier(.4,0,.6,1) infinite":"drawglow 1.2s ease-in-out infinite"}}>
            {st==="spin"?<span className="text-4xl select-none">{"?"}</span>:<span className="text-4xl" style={{animation:"drawpop .5s ease-out"}}>{opp?<Bdg id={opp} size={34}/>:"—"}</span>}
          </div>
        </div>
        {st==="spin"?(
          <div className="text-center text-sm font-black text-amber-300 animate-pulse">La boule tourne… </div>
        ):(
          <div>
            {opp?(
              <div className="text-center">
                <div className="text-lg font-black text-white" style={{animation:"drawpop .5s ease-out"}}>{nameOf(opp).toUpperCase()}</div>
                <div className="text-[11px] font-bold text-white/60">Ton adversaire du prochain tour est désigné !</div>
              </div>
            ):(<div className="text-center text-[11px] font-bold text-white/60">Tu es EXEMPTÉ ce tour ! </div>)}
            {nd&&(
              <div className="mt-3">
                <div className="text-[10px] font-black text-white/60 tracking-widest mb-1.5"> TOUT LE TABLEAU DU TOUR :</div>
                <div className="grid gap-1 max-h-[38vh] overflow-y-auto">
                  {nd.pairs.map((p,i)=>{const bossP=p[0]==="boss"||p[1]==="boss";const A=p[0],B=p[1];return (
                    <div key={i} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold" style={{background:bossP?"linear-gradient(90deg,rgba(180,83,9,.4),rgba(245,158,11,.4))":"rgba(0,0,0,.3)",border:bossP?"1px solid rgba(251,191,36,.6)":"1px solid rgba(255,255,255,.08)"}}>
                      <span className="w-5 text-center"><Bdg id={A} size={16}/></span>
                      <span className={"flex-1 truncate "+(bossP?"text-amber-200":"text-white/85")}>{A==="boss"?"FC GAB  (TOI)":nameOf(A)}</span>
                      <span className="font-black text-white/70 text-[9px]">VS</span>
                      <span className={"flex-1 truncate text-right "+(bossP?"text-amber-200":"text-white/85")}>{B==="boss"?"FC GAB  (TOI)":(p.length<2?"EXEMPTÉ ":nameOf(B))}</span>
                      <span className="w-5 text-center">{p.length<2?"—":<Bdg id={B} size={16}/>}</span>
                    </div>
                  );})}
                </div>
              </div>
            )}
            <button onClick={onClose} className="mt-3 w-full py-2.5 rounded-full font-black text-sm text-white" style={{background:"linear-gradient(90deg,#dc2626,#f59e0b)",boxShadow:"0 0 18px rgba(245,158,11,.5)"}}> PRÉPARER CE MATCH</button>
          </div>
        )}
      </div>
    </div>
  );
}
export function LiveMatch({oppId,label,isCup,home,arena,fac,onEnd,onGoal,onInj}){
  const [diffB]=useState(()=>{ try{ const v=parseInt(localStorage.getItem("paniniDiff")||"0",10); return isNaN(v)?0:v; }catch(e){ return 0; } });
  const [haB]=useState(()=>{ try{ const h=localStorage.getItem("paniniHomeAdv"); return h==="aucun"?0:(h==="fort"?1.55:1); }catch(e){ return 1; } });
  const [confOn]=useState(()=>{ try{ return localStorage.getItem("paniniConfetti")!=="0"; }catch(e){ return true; } });
  const [anthemId]=useState(()=>{ try{ const a=localStorage.getItem("paniniAnthem"); return (!a||a==="aucun"||a==="boss")?"boss":a; }catch(e){ return "boss"; } });
  useEffect(()=>{ try{ warmChant(home===false?oppId:anthemId); }catch(e){} },[]);
  const pitchB=(home===false?0:[0,0.3,0.6][(fac&&fac.pitch)||0]);
  const myS=bossStr()+(home===false?-1.8:2.9)*haB+pitchB,opS=clubStrength(clubOf(oppId))+(home===false?2.9:-1.8)*haB+diffB;
  const stad=(home===false)?stadiumOf(oppId):[(arena&&arena.n)||STADIUM_OF.boss[0],STADIUM_OF.boss[1]];
  const fan=fanOf(home===false?oppId:"boss");
  const [boot]=useState(()=>{try{const s=localStorage.getItem(LIVE_KEY);if(!s)return null;const o=JSON.parse(s);return (o&&o.oppId===oppId&&o.label===label&&o.isCup===isCup&&o.evs&&o.mine)?o:null;}catch(e){return null;}});
  const [gen]=useState(()=>{
    if(boot)return boot;
    const shareH=1/(1+Math.exp(-(myS-opS)*0.38));
    const domH=Math.max(0,myS-opS);
    const dF=myS-opS;
    const base=2.6;
    const gapT=dF<0?-dF:dF; const sgn=dF>=0?1:-1;
    let skew;
    if(gapT<1.5){ skew=0.08*gapT/1.5; }
    else if(gapT<3){ skew=0.08+0.20*((gapT-1.5)/1.5); }
    else { skew=0.28+0.62*Math.min(1,(gapT-3)/5); }
    const chH=Math.max(1,poisson(clampL(base+(sgn>0?1:-1)*base*skew)));
    const chA=Math.max(1,poisson(clampL(base+(sgn>0?-1:1)*base*skew)));
    const evs=[];
    for(let i=0;i<chH;i++)evs.push({m:5+ri(85),s:0,inter:true,res:false});
    for(let i=0;i<chA;i++)evs.push({m:5+ri(85),s:1,inter:true,res:false});
    const qp=(()=>{ try{ const q=localStorage.getItem("paniniQuiz"); return q==="rare"?0.2:(q==="jamais"?0:(q==="beaucoup"?0.65:0.5)); }catch(e){ return 0.5; } })();
    evs.forEach(e=>{const r=R();e.zn=10+ri(60);if(r<qp){e.k="quiz";e.q=makeQuiz();}else{const r2=R();e.k=r2<0.2?"cage":(r2<0.4?"cf":(r2<0.6?"drib":(r2<0.8?"tac":"head")));}});
    if(R()<1.0){const mine=evs.filter(e=>e.s===0&&e.k==="quiz");if(mine.length){const qe=mine[Math.floor(R()*mine.length)];qe.q=makeQuiz();}}
    const nr=R()<0.15?1:(R()<0.05?2:0);
    for(let i=0;i<nr;i++)evs.push({m:15+ri(70),s:R()<0.55?1:0,k:"red",inter:false,res:false});
    for(let i=0;i<2;i++)if(R()<0.15)evs.push({m:12+ri(70),s:i,k:"inj",inter:false,res:false});
    evs.sort((a,b)=>a.m-b.m);
    const st=loadXIRaw();const layout=FORMATIONS[st.form]||FORMATIONS["4-3-3"];
    const mine=layout.map((s,i)=>{const p=st.slots[i]?playerById(st.slots[i]):null;return {x:s.x,y:s.y,n:p?p.name:null,g:s.p==="G"};});
    const opSq=parseSquad(clubOf(oppId)).slice().sort((a,b)=>b.rating-a.rating).slice(0,11);
    const theirs=FORMATIONS["4-3-3"].map((s,i)=>({x:100-s.x,y:100-s.y,n:opSq[i]?opSq[i].name:null,g:i===0}));
    return {evs:evs,mine:mine,theirs:theirs};
  });
  const [min,setMin]=useState(boot?Math.min(boot.min||0,90):0);
  const [addTime]=useState(boot?(boot.add||2):Math.max(1,Math.min(6,1+ri(4))));
  const [glideSlow]=useState(()=>{ try{ return localStorage.getItem("paniniGlide")!=="fast"; }catch(e){ return true; } });
  const [spdMult]=useState(()=>{ try{ return localStorage.getItem("paniniMatchSpeed")==="slow"?0.5:1; }catch(e){ return 1; } });
  const [stt,setStt]=useState(boot&&boot.stt?boot.stt:{shH:0,shA:0,onH:0,onA:0,coH:0,coA:0,rH:0,rA:0});
  const [feed,setFeed]=useState(boot&&boot.feed?boot.feed:[]);
  const [pens,setPens]=useState(boot&&boot.pens?boot.pens:null);
  const [score,setScore]=useState(boot&&boot.score?boot.score:[0,0]);
  const [chance,setChance]=useState(null);
  // =====  CONDUITE DU BALLON : un porteur désigné, passes fluides entre joueurs =====
  const [carr,setCarr]=useState({side:0,i:6});
  const carrRef=useRef({side:0,i:6});
  const stC=chance&&chance.ev?{color:chance.ev.s===0?"#fbbf24":"#f87171",textShadow:"0 1px 6px rgba(0,0,0,.6)"}:null;  const [cele,setCele]=useState(null);
  const [et,setEt]=useState(boot?(boot.min>90&&boot.min<119):false);
  const [kickoff,setKickoff]=useState(!!boot);
  const [paused,setPaused]=useState(false);
  const doneRef=useRef(false);
  const announcedRef=useRef(false);
  const htRef=useRef(boot?(boot.min>=45):false);
  const statRef=useRef(boot?Math.floor(boot.min||0):0);
  const ambRef=useRef(null);
  const chantRef=useRef(null);
  const [sndOk,setSndOk]=useState(null);
  useEffect(()=>{ if(!kickoff) return; const iv=setInterval(()=>{ try{ setSndOk(!!AC&&AC.state==="running"); }catch(e){} },1200); return ()=>clearInterval(iv); },[kickoff]);
  function fixSound(){
    try{ if(AC&&AC.close){ AC.close(); } }catch(e){}
    AC=null; actx();
    try{ whistle(0); crowdApplause(); }catch(e){}
    if(!chantRef.current){ chantRef.current=playStadiumChant(home===false?oppId:anthemId); }
    if(!ambRef.current){ ambRef.current=crowdAmbient(); }
    setSndOk(true);
  }
  const qSeenRef=useRef(false);
  useEffect(()=>{
    if(chance&&chance.phase==="ask"&&chance.ev.k==="quiz"&&chance.ev.q&&chance.ev.q.q){
      const t=chance.ev.q.q; const key=t.indexOf(" — ")>=0?t.slice(t.indexOf(" — ")+3):t;
      try{ let used=JSON.parse(localStorage.getItem("paniniQuizUsed")||"[]"); if(!Array.isArray(used)||used.some(u=>typeof u!=="string"))used=[];
        if(!used.includes(key)){ used.push(key); localStorage.setItem("paniniQuizUsed",JSON.stringify(used)); } }catch(e){}
    }
  },[chance]);
  useEffect(()=>{ try{ if(AC){ if(paused){ AC.suspend(); } else { AC.resume(); } } }catch(e){} try{ (window.__paniniAudios||[]).forEach(function(x){ if(x.__want){ if(paused){ try{ x.pause(); }catch(e){} } else { try{ if(x.paused) x.play().catch(function(){}); }catch(e){} } } }); }catch(e){} return undefined; },[paused]);
  useEffect(()=>{ // AMBIANCE
    if(kickoff&&!chantRef.current){ chantRef.current=playStadiumChant(home===false?oppId:anthemId); }
    if(kickoff&&!ambRef.current){ ambRef.current=crowdAmbient(); }
    return ()=>{ if(chantRef.current){ try{chantRef.current();}catch(e){} chantRef.current=null; } if(ambRef.current){ try{ambRef.current();}catch(e){} ambRef.current=null; } };
  },[kickoff]);
  // passe / conduite : reporté sous la définition de poss (cf. plus bas)
  useEffect(()=>{ try{localStorage.setItem(LIVE_KEY,JSON.stringify({oppId:oppId,label:label,isCup:isCup,home:home,min:min,add:addTime,score:score,stt:stt,feed:feed,pens:pens==="run"?null:pens,evs:gen.evs,mine:gen.mine,theirs:gen.theirs}));}catch(e){}},[min,score,stt,feed,pens]);
  function finish(r){try{localStorage.removeItem(LIVE_KEY);}catch(e){} if(chantRef.current){try{chantRef.current();}catch(e){} chantRef.current=null;} if(ambRef.current){try{ambRef.current();}catch(e){} ambRef.current=null;} threeWhistles(); const my=home===false?{sh:stt.shA,on:stt.onA,co:stt.coA,red:stt.rA||0}:{sh:stt.shH,on:stt.onH,co:stt.coH,red:stt.rH||0}; const op=home===false?{sh:stt.shH,on:stt.onH,co:stt.coH,red:stt.rH||0}:{sh:stt.shA,on:stt.onA,co:stt.coA,red:stt.rA||0}; onEnd({...r, st:{p:poss, my:my, op:op}}); }
  const possT=Math.max(32,Math.min(68,50+(myS-opS)*1.8+((stt.rA||0)-(stt.rH||0))*2.5));
  const poss=Math.round(Math.max(20,Math.min(80,possT+Math.sin(min/7)*3)));
  // passe / conduite : toutes les 1.2-2.6s, le ballon change de porteur (passe courte privilégiée, biais offensif, pertes liées à la possession)
  useEffect(()=>{
    if(!kickoff||paused||chance||cele||pens==="run") return undefined;
    const iv=setInterval(()=>{
      const cur=carrRef.current;
      const mySide=R()*100<poss?0:1;
      let side=cur.side;
      if(side!==mySide&&R()<0.5) side=mySide;
      const t2=side===0?gen.mine:gen.theirs;
      const from=(()=>{const t=cur.side===0?gen.mine:gen.theirs;const p=t[cur.i]||t[0];return {x:p.x,y:100-p.y};})();
      const cands=[];
      for(let k=0;k<t2.length;k++){
        if(side===cur.side&&k===cur.i) continue;
        const p2=t2[k];const to={x:p2.x,y:100-p2.y};
        const d=Math.hypot(to.x-from.x,to.y-from.y);
        let wt=1.4/(1+d/9);
        if(side===0) wt+=Math.max(0,(60-to.y))/45*0.7; else wt+=Math.max(0,(to.y-40))/45*0.7;
        if(k===0) wt*=0.45;
        cands.push({k,wt});
      }
      let sum=0;cands.forEach(c=>sum+=Math.max(0.05,c.wt));
      let r2=R()*sum,pick=cands[0];
      for(const c of cands){ r2-=Math.max(0.05,c.wt); if(r2<=0){pick=c;break;} }
      carrRef.current={side:side,i:pick.k};
      setCarr({side:side,i:pick.k});
    },1200+Math.floor(R()*1400));
    return ()=>clearInterval(iv);
  },[kickoff,paused,chance,cele,pens,poss]);
  const gh=score[0],ga=score[1];
  const amb=(()=>{const homeLead=home===false?(ga-gh):(gh-ga);
    if(min>=85&&homeLead!==0)return "TOUT LE STADE EST DEBOUT, ça chauffe !";
    if(homeLead>=2)return "La foule est en délire absolu : « "+fan+" »";
    if(homeLead<=-2)return "Les tribunes sifflent, ambiance électrique !";
    if(min<8)return "Le stade entonne son chant : « "+fan+" »";
    return "« "+fan+" »";})();
  useEffect(()=>{
    if(chance||pens)return;
    gen.evs.forEach(e=>{
      if(e.m<=min&&!e.res){
        e.res=true;
        if(e.k==="red"){ whistle(0); const who=e.s===0?"FC GAB":nameOf(oppId); setStt(s=>e.s===0?{...s,rH:(s.rH||0)+1}:{...s,rA:(s.rA||0)+1}); setFeed(f=>[(" "+Math.floor(min)+"'CARTON ROUGE pour "+who+" !")].concat(f).slice(0,5)); }
        else if(e.k==="inj"){ const bp=["cuisse","cheville","genou","épaule","dos"][ri(5)]; const hurt=e.s===0?pickScorer("boss"):null; const who=e.s===0?hurt+"(FC GAB)":nameOf(oppId); const sq=parseSquad(clubOf(e.s===0?"boss":oppId)).slice(11); const inn=sq.length?sq[Math.floor(R()*sq.length)].name:"un jeune"; const sv=(e.s===0&&R()<0.3)?2+ri(4):0; if(sv&&onInj)onInj(hurt,sv); setFeed(f=>[(" "+Math.floor(min)+"' "+who+" : "+bp+" —  "+inn+"entre en jeu"+(sv?" — OUT "+sv+"matchs !":""))].concat(f).slice(0,5)); }
        else if(e.inter){ try{crowdSwell(0.3);}catch(e2){} const pre=(e.s===0)?cpuDive():oppShot(); setChance({ev:e,phase:"ask",att:pickScorer(e.s===0?"boss":oppId),pre:pre,greens:(e.k==="cage"||!e.k)?shuffle([0,1,2,3,4,5,6,7,8,9,10,11]).slice(0,6):null}); }
        else if(e.s===0){ whistle(0); try{ if(home!==false) crowdRoar(); else crowdHush(); }catch(e2){} const sc=pickScorer("boss"); const asst=R()<0.75?pickScorer("boss",sc):null; if(onGoal)onGoal(sc,asst); setScore(s=>[s[0]+1,s[1]]); setStt(s=>({...s,shH:s.shH+1,onH:s.onH+1})); setFeed(f=>[(" "+Math.floor(min)+"'BUT de "+sc+(asst?"(passe de "+asst+")":"")+" ! (FC GAB)")].concat(f).slice(0,5)); setCele({t:0,s:sc,m:Math.floor(min)}); setTimeout(()=>setCele(null),5000); }
        else{ whistle(0); try{ if(home!==false) crowdHush(); else crowdRoar(); }catch(e2){} const sc=pickScorer(oppId); setScore(s=>[s[0],s[1]+1]); setStt(s=>({...s,shA:s.shA+1,onA:s.onA+1})); setFeed(f=>[(" "+Math.floor(min)+"'BUT de "+sc+" ! ("+nameOf(oppId)+")")].concat(f).slice(0,5)); setCele({t:1,s:sc,m:Math.floor(min)}); setTimeout(()=>setCele(null),5000); }
      }
    });
  },[min]);
  useEffect(()=>{
    const mi=Math.floor(min);
    if(mi>statRef.current){
      statRef.current=mi;
      setStt(s=>{const pMy=poss/100;const shH=s.shH+(R()<(0.10+pMy*0.10)?1:0);const shA=s.shA+(R()<(0.10+(1-pMy)*0.10)?1:0);return {shH:shH,shA:shA,onH:s.onH+(shH>s.shH&&R()<0.45?1:0),onA:s.onA+(shA>s.shA&&R()<0.45?1:0),coH:s.coH+(R()<(0.03+pMy*0.05)?1:0),coA:s.coA+(R()<(0.03+(1-pMy)*0.05)?1:0),rH:s.rH||0,rA:s.rA||0};});
      if(R()<0.3){const my=poss>=50;const nm=nameOf(oppId);const lines=[
        "Superbe arrêt de "+(my?"ton gardien !":"le gardien de "+nm+" !"),
        "Carton jaune pour "+(R()<0.55?nm+" après un duel musclé":"FC GAB après un tacle appuyé"),
        "Le public est en feu !",
        "Contre-attaque de "+(R()<0.5?"FC GAB":"de "+nm)+"… fracturée in extremis",
        "Frappe lointaine de "+(my?"FC GAB":"de "+nm)+" — captée !"
      ];const pick=Math.floor(R()*lines.length);
        if(lines[pick].indexOf("Carton jaune")>=0) whistle(0,false);
        setFeed(f=>[lines[pick]].concat(f).slice(0,5));}
    }
  },[min]);
  useEffect(()=>{
        if(!kickoff||paused)return;
    if(chance||pens==="run"||cele)return;
    if(pens){finish({gm:gh,go:ga,pens:pens.w===0?"W":"L"});return;}
    if(min>=90){
      if(min<90.01){setMin(90.02);return;}
      if(announcedRef.current!==true){announcedRef.current=true;setFeed(f=>["TEMPS ADDITIONNEL : "+addTime+" min !"].concat(f).slice(0,5));}
      if(min>=90+addTime){
      if(doneRef.current)return;
      if(gh===ga&&isCup){
        if(!et){ setEt(true); setFeed(f=>["90' : MATCH NUL — PROLONGATION (2×15 min) !"].concat(f).slice(0,5)); setMin(90.01); return; }
        if(min<120){ return; }
        doneRef.current=true; setPens("run"); return;
      }
      doneRef.current=true;
      finish({gm:gh,go:ga,pens:null});return;
      }
    }
    if(!htRef.current&&min>=45){htRef.current=true;whistle(0,false);const tm=setTimeout(()=>setMin(45.2),2600);return ()=>clearTimeout(tm);}
    const tm=setTimeout(()=>{setMin(m=>Math.min(m+0.085*spdMult, et?120.02:(90+addTime+0.01)));},95);
    return ()=>clearTimeout(tm);
  },[min,chance,pens,score,cele,et,kickoff,paused]);
  function coreResolve(goal,dive,shot,txt){
    const c=chance,e=c.ev;
    setStt(s=>({...s,shH:s.shH+(e.s===0?1:0),shA:s.shA+(e.s===1?1:0),onH:s.onH+(e.s===0&&goal?1:0),onA:s.onA+(e.s===1&&goal?1:0)}));
    setChance({ev:e,phase:"result",goal:goal,att:c.att,dive:dive,shot:shot,greens:c.greens});
    setTimeout(()=>{
      if(goal){ whistle(0); try{ if(e.s===0){ if(home!==false) crowdRoar(); else crowdHush(); } else { if(home!==false) crowdHush(); else crowdRoar(); } }catch(e2){} const asst2=(e.s===0&&R()<0.75)?pickScorer("boss",c.att):null; setScore(s=>e.s===0?[s[0]+1,s[1]]:[s[0],s[1]+1]); setFeed(f=>[(" "+e.m+"' "+(txt||("BUT "+(e.s===0?"DE FC GAB — ":"DE "+nameOf(oppId).toUpperCase()+" — ")))+c.att+(asst2?"(passe de "+asst2+")":"")+" !")].concat(f).slice(0,5)); if(e.s===0&&onGoal)onGoal(c.att,asst2); setCele({t:e.s,s:c.att,m:e.m}); setTimeout(()=>setCele(null),5000); }
      else{ setFeed(f=>[(txt||(" "+e.m+"'ARRÊT DU GARDIEN ! "+(e.s===0?("Occasion manquée par "+c.att+"."):("FC GAB s'en sort bien sur la frappe de "+c.att+" !"))))].concat(f).slice(0,5)); }
      setChance(null);
    },2600);
  }
  function resolveChance(z){
    const e=chance.ev;let goal,dive,shot;
    if(e.s===0){ shot=z; dive=(chance.pre!==undefined?chance.pre:cpuDive()); goal=(chance.greens||[]).indexOf(z)>=0; }
    else{ shot=(chance.pre!==undefined?chance.pre:oppShot()); dive=z; goal=shotOutcome(shot,dive); }
    coreResolve(goal,dive,shot);
  }
  function resolveCF(inZone){const e=chance.ev;const goal=e.s===0?inZone:!inZone;coreResolve(goal,null,null,e.s===0?" "+e.m+"'COUP FRANC MAGISTRAL DE "+chance.att+" — la lucarne !":" "+e.m+"'COUP FRANC ADVERSE — ton gardien dévie au poing !");}
  function resolveDrib(dir){const e=chance.ev;const other=R()<0.5?0:1;const goal=other!==dir;coreResolve(goal,null,null,e.s===0?(goal?" "+e.m+"' "+chance.att+"crochète le défenseur et conclut !":" "+e.m+"'Dribble stoppé — le défenseur a lu ton côté !"):(goal?" "+e.m+"' "+chance.att+"élimine ton défenseur…":" "+e.m+"'SUPERBE TACKLE — tu as lu son dribble !"));}
  function resolveTac(p){const e=chance.ev;const goal=e.s===0?(R()<p):(R()>=p);coreResolve(goal,null,null,e.s===0?(goal?" "+e.m+"'CHOIX TACTIQUE PARFAIT — "+chance.att+"conclut l'action !":" "+e.m+"'Le défenseur a lu ta tactique…"):(goal?" "+e.m+"'L'attaque adverse fait mal…":" "+e.m+"'TON CHOIX DÉFENSIF A PAYÉ — arrêt décisif !"));}
  function resolveQuiz(a){const e=chance.ev;const good=a===e.q.ok;const goal=e.s===0?good:!good;coreResolve(goal,null,null,goal?(e.s===0?("QUIZ RÉUSSI — "+chance.att+"transforme l'occasion ! (réponse : "+e.q.opts[e.q.ok]+")"):("QUIZ RATÉ… la bonne réponse était : "+e.q.opts[e.q.ok]+" — "+chance.att+"en profite !")):(e.s===0?("QUIZ RATÉ… la bonne réponse était : "+e.q.opts[e.q.ok]+" — l'occasion est perdue !"):("QUIZ RÉUSSI — "+chance.att+"est stoppé ! (réponse : "+e.q.opts[e.q.ok]+")")));}
  function resolveHead(hit){const e=chance.ev;const goal=e.s===0?hit:!hit;coreResolve(goal,null,null,goal?(e.s===0?(" "+e.m+"'TÊTE MAGISTRALE DE "+chance.att+"SUR LE CENTRE — BUUUT !"):(" "+e.m+"' "+chance.att+"place sa tête au premier poteau…")):(e.s===0?(" "+e.m+"'Le gardien détourne la tête de "+chance.att+" !"):(" "+e.m+"'INTERVENTION PARFAITE — "+chance.att+"rate complètement son tête-à-queue !")));}
  const ballPos=(s,i)=>{const t=s===0?gen.mine:gen.theirs;const p=t[i]||t[0];
    const jx=s===1?1.7*Math.sin(min*1.25+i*1.9)+0.6*Math.sin(min*3.1+i*0.7):1.7*Math.sin(min*1.15+i*2.3)+0.6*Math.sin(min*2.9+i*0.8);
    const jy=s===1?1.7*Math.cos(min*1.05+i*1.3)+0.6*Math.cos(min*2.7+i*0.9):1.7*Math.cos(min*1.35+i*1.1)+0.6*Math.cos(min*3.3+i*0.6);
    return {x:Math.max(3,Math.min(97,p.x+jx)),y:Math.max(3,Math.min(97,100-p.y+jy))};};
  const ball= cele ? {x:50,y:cele.t===0?4:96} : (chance&&chance.ev ? (()=>{
    const e=chance.ev; const side=e.s===0?gen.mine:gen.theirs; let best=null,bY=-1;
    side.forEach(p=>{ if(p.y>bY){bY=p.y;best=p;} });
    const bx=e.s===0?best.x:best.x, by=e.s===0?(100-best.y):best.y;
    return {x:Math.max(4,Math.min(96,bx+2.5*Math.sin(min*3.1))), y:Math.max(4,Math.min(96,by+2*Math.cos(min*2.7)))};
  })() : (()=>{const c2=ballPos(carr.side,carr.i);return {x:c2.x+2.2,y:c2.y+1.5};})());
  const statRow=(lab,a,b)=>(<div key={lab} className="flex items-center gap-2 text-[11px] font-bold text-white"><span className="w-10 text-right">{a}</span><span className="flex-1 text-center text-white/60 tracking-widest text-[9px]">{lab}</span><span className="w-10">{b}</span></div>);
  if(!kickoff)return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/90">
      <style>{`@keyframes introL{0%{transform:translateX(-70px);opacity:0}70%{transform:translateX(8px);opacity:1}100%{transform:translateX(0);opacity:1}}@keyframes introR{0%{transform:translateX(70px);opacity:0}70%{transform:translateX(-8px);opacity:1}100%{transform:translateX(0);opacity:1}}@keyframes introPop{0%{transform:scale(0);opacity:0}60%{transform:scale(1.4)}100%{transform:scale(1);opacity:1}}@keyframes introGlow{0%,100%{text-shadow:0 0 8px rgba(251,191,36,.6)}50%{text-shadow:0 0 26px rgba(251,191,36,1)}}`}</style>
      <div className="w-full max-w-lg rounded-2xl overflow-hidden text-center relative" style={{background:"linear-gradient(180deg,#020617,#064e22 60%,#020617)",border:"2px solid rgba(251,191,36,.4)",boxShadow:"0 0 60px rgba(251,191,36,.15)"}}>
        <div className="px-3 py-1.5 text-[10px] font-black text-white/80 tracking-widest" style={{background:"rgba(0,0,0,.4)"}}>{label}</div>
        <div className="p-6">
          <div className="flex items-center justify-center gap-5">
            <div style={{animation:"introL .9s ease-out both"}}>
              <div className="text-7xl">{home===false?<Bdg id={oppId} size={60}/>:"★"}</div>
              <div className="text-xs font-black text-white mt-2">{home===false?nameOf(oppId).toUpperCase():"FC GAB"}</div>
              <div className="text-[9px] font-bold text-amber-300 mt-0.5">DOMICILE</div>
            </div>
            <div className="text-4xl font-black text-amber-400" style={{animation:"introPop .7s .4s ease-out both"}}>VS</div>
            <div style={{animation:"introR .9s .2s ease-out both"}}>
              <div className="text-7xl">{home===false?"★":<Bdg id={oppId} size={60}/>}</div>
              <div className="text-xs font-black text-white mt-2">{home===false?"FC GAB":nameOf(oppId).toUpperCase()}</div>
              <div className="text-[9px] font-bold text-amber-300 mt-0.5">EXTÉRIEUR</div>
            </div>
          </div>
          <div className="mt-4 text-[11px] font-black text-white/80 tracking-widest" style={{animation:"introPop .6s .7s ease-out both",textShadow:"0 1px 4px rgba(0,0,0,.8)"}}> {stad[0].toUpperCase()}</div>
          <div className="mt-1.5 text-[10px] font-bold italic text-amber-200/90" style={{animation:"introPop .6s 1s ease-out both",textShadow:"0 1px 4px rgba(0,0,0,.8)"}}> « {fan} »</div>
          <div className="mt-3 text-sm font-black text-amber-400 tracking-widest" style={{animation:"introGlow 1.6s .8s infinite"}}> PRÊT POUR LE COUP D'ENVOI</div>
          <button onClick={()=>{actx();try{crowdApplause();}catch(e){};setKickoff(true);}} className="mt-4 w-full py-3 rounded-full font-black text-sm text-white" style={{background:"linear-gradient(90deg,#dc2626,#f59e0b)",boxShadow:"0 0 22px rgba(245,158,11,.55)"}}> SIFFLER LE COUP D'ENVOI</button>
        </div>
      </div>
    </div>
  );
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 overflow-y-auto bg-black/[.78]">
      <div className="w-full max-w-lg max-h-[94vh] overflow-y-auto rounded-2xl" style={{background:"linear-gradient(180deg,#064e22,#0c7a3d 45%,#0a5c30)",border:"2px solid rgba(255,255,255,.25)",boxShadow:"0 20px 60px rgba(0,0,0,.7)"}}>
        <div className="px-3 py-1.5 text-center text-[10px] font-black text-white/80 tracking-widest bg-black/30">{label}</div>
        <div className="p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="text-center flex-1 min-w-0"><div className="text-3xl">{home===false?<Bdg id={oppId} size={26}/>:"★"}</div><div className="text-[10px] font-black text-white truncate">{home===false?nameOf(oppId).toUpperCase():"FC GAB"}</div></div>
            <div className="text-center px-3">
              <div className="text-5xl font-black text-white leading-none" style={{textShadow:"0 2px 10px rgba(0,0,0,.6)"}}>{pens&&pens!=="run"?(home===false?(pens.pa+" - "+pens.ph):(pens.ph+" - "+pens.pa)):((home===false?(ga+" - "+gh):(gh+" - "+ga)))}</div>
              <div className="text-[11px] font-black text-amber-300 mt-1">{pens==="run"?"TIRS AU BUT…":(pens?(pens.w===0?"TAB GAGNÉS ! ":"TAB PERDUS…"):((min>=45&&min<45.2)?"MI-TEMPS":(min>90?(et&&min>90?("PROL. "+Math.min(30,Math.ceil(min-90))+"' "):("90+"+Math.ceil(min-90)+"' ")):Math.floor(Math.min(min,90))+"'")))}</div>
            </div>
            <div className="text-center flex-1 min-w-0"><div className="text-3xl">{home===false?"★":<Bdg id={oppId} size={26}/>}</div><div className="text-[10px] font-black text-white truncate">{home===false?"FC GAB":nameOf(oppId).toUpperCase()}</div></div>
          </div>
          <div className="mt-2 h-1.5 rounded-full bg-black/40 overflow-hidden"><div className="h-full bg-amber-400 rounded-full transition-all" style={{width:(Math.min(min,90)/90*100)+"%"}}/></div>
          <div className="mt-1.5 text-center text-[9px] font-bold text-white/95 tracking-wide py-1 rounded-lg" style={{background:stad[1]+"66",border:"1px solid "+stad[1],textShadow:"0 1px 2px rgba(0,0,0,.75)"}}>{amb}</div>
          <div className="mt-1.5 flex justify-center items-center gap-2"><button onClick={()=>setPaused(p=>!p)} className="px-5 py-1 rounded-full font-black text-[11px]" style={{background:paused?"linear-gradient(90deg,#16a34a,#22c55e)":"rgba(0,0,0,.4)",color:"#fff",border:"1px solid rgba(255,255,255,.3)"}}>{paused?"REPRENDRE":"PAUSE"}</button>{sndOk===false&&<button onClick={fixSound} className="px-3 py-1 rounded-full font-black text-[10px] text-white bg-[rgba(220,38,38,.65)] border-[rgba(251,191,36,.55)]"> SON COUPÉ — RÉACTIVER</button>}{sndOk===true&&<span className="text-[10px]"></span>}</div>
          <div className="mt-2 flex gap-2 items-stretch">
            <div className="rounded-xl overflow-hidden shrink-0" style={{width:"36%",background:stad[1],backgroundImage:"repeating-linear-gradient(135deg,rgba(0,0,0,.38) 0 2px,rgba(0,0,0,.12) 2px 4px)",border:"1px solid rgba(255,255,255,.3)",boxShadow:"0 0 16px "+stad[1]+"66",padding:"3px"}}>
              <div className="text-center text-[7px] font-black text-white/95 tracking-widest pb-0.5" style={{textShadow:"0 1px 2px rgba(0,0,0,.85)"}}> {stad[0].toUpperCase()}</div>
              <div style={{background:"linear-gradient(180deg,#065f2b,#0a7a3a)",borderRadius:"4px",overflow:"hidden"}}>
            <svg className="w-full block" viewBox="0 0 100 100" style={{display:"block"}}>
              <rect x="2" y="2" width="96" height="96" fill="none" stroke="rgba(255,255,255,.4)" strokeWidth="0.5"/>
              <line x1="2" y1="50" x2="98" y2="50" stroke="rgba(255,255,255,.4)" strokeWidth="0.5"/>
              <circle cx="50" cy="50" r="8" fill="none" stroke="rgba(255,255,255,.4)" strokeWidth="0.5"/>
              <rect x="30" y="2" width="40" height="12" fill="none" stroke="rgba(255,255,255,.4)" strokeWidth="0.5"/>
              <rect x="30" y="86" width="40" height="12" fill="none" stroke="rgba(255,255,255,.4)" strokeWidth="0.5"/>
              {gen.theirs.map((p,i)=>{const jx=1.7*Math.sin(min*1.25+i*1.9)+0.6*Math.sin(min*3.1+i*0.7),jy=1.7*Math.cos(min*1.05+i*1.3)+0.6*Math.cos(min*2.7+i*0.9);return (<circle key={"t"+i} cx={Math.max(3,Math.min(97,p.x+jx))} cy={Math.max(3,Math.min(97,100-p.y+jy))} r={i===0?2.4:1.9} fill={i===0?"#fbbf24":"#f87171"} stroke="rgba(0,0,0,.4)" strokeWidth="0.4"/>);})}
              {gen.mine.map((p,i)=>{const jx=1.7*Math.sin(min*1.15+i*2.3)+0.6*Math.sin(min*2.9+i*0.8),jy=1.7*Math.cos(min*1.35+i*1.1)+0.6*Math.cos(min*3.3+i*0.6);return (<circle key={"m"+i} cx={Math.max(3,Math.min(97,p.x+jx))} cy={Math.max(3,Math.min(97,100-p.y+jy))} r={i===0?2.4:1.9} fill={i===0?"#a3e635":"#34d399"} stroke="rgba(0,0,0,.4)" strokeWidth="0.4"/>);})}
              {!cele&&!(chance&&chance.ev)&&(()=>{const c3=ballPos(carr.side,carr.i);return (<circle key="ringCarr" cx={c3.x} cy={c3.y} r="2.8" fill="none" stroke={carr.side===0?"rgba(251,191,36,.9)":"rgba(248,113,113,.9)"} strokeWidth="0.35"/>);})()}
              <g style={{transform:"translate("+ball.x+"px,"+ball.y+"px)",transition:"transform "+(glideSlow?"0.84s":"0.42s")+" cubic-bezier(.25,.75,.4,1)"}}>
                <circle r="1.8" fill="#fff" stroke="#000" strokeWidth="0.4"/>
              </g>
            </svg>
              </div>
            </div>
            <div className="flex-1 rounded-xl p-2 flex flex-col justify-center gap-1.5" style={{background:"rgba(0,0,0,.22)"}}>
              {statRow("POSSESSION",(home===false?(100-poss):poss)+" %",(home===false?poss:(100-poss))+" %")}
              {statRow("TIRS",home===false?stt.shA:stt.shH,home===false?stt.shH:stt.shA)}
              {statRow("TIRS CADRÉS",home===false?stt.onA:stt.onH,home===false?stt.onH:stt.onA)}
              {statRow("CORNERS",home===false?stt.coA:stt.coH,home===false?stt.coH:stt.coA)}
            </div>
          </div>
          {chance&&chance.phase==="ask"&&(
            <div className="mt-2 rounded-xl overflow-hidden" style={{background:"linear-gradient(160deg,rgba(0,0,0,.62),rgba(15,23,42,.85))",border:"1px solid "+(chance.ev.s===0?"#fbbf24":"#ef4444"),boxShadow:"0 0 22px "+(chance.ev.s===0?"rgba(251,191,36,.25)":"rgba(239,68,68,.25)")}}>
              <div className="flex items-center justify-between px-3 py-1.5" style={{background:chance.ev.s===0?"linear-gradient(90deg,rgba(180,83,9,.85),rgba(245,158,11,.85))":"linear-gradient(90deg,rgba(153,27,27,.85),rgba(239,68,68,.85))"}}>
                <span className="text-[10px] font-black text-white tracking-widest"> {chance.ev.m}' · {chance.ev.s===0?"FC GAB ATTAQUE":nameOf(oppId).toUpperCase()+"ATTAQUE"}</span>
                <span className="text-[9px] font-black text-white/85 px-2 py-0.5 rounded-full bg-black/35">{({quiz:"QUIZ",cage:"FINITION",cf:"COUP FRANC",drib:"DRIBBLE",tac:"TACTIQUE",head:"TÊTE"})[chance.ev.k||"cage"]}</span>
              </div>
              <div className="p-3">
              {chance.ev.k==="quiz"&&(
                <div>
                  <div className="text-center text-[11px] font-black tracking-wide text-amber-200" style={{textShadow:"0 1px 6px rgba(0,0,0,.6)"}}>{chance.ev.q.q}</div>
                  <div className="grid grid-cols-2 gap-1.5 mt-2">
                    {chance.ev.q.opts.map((o,i)=>(<button key={i} onClick={()=>resolveQuiz(i)} className="py-2.5 rounded-lg text-[11px] font-black text-white transition-all active:scale-95 hover:brightness-110" style={{background:"linear-gradient(160deg,#7c3aed,#a855f7)",border:"1px solid rgba(255,255,255,.35)",boxShadow:"0 4px 12px rgba(124,58,237,.4)"}}>{o}</button>))}
                  </div>
                  <div className="text-[9px] font-bold text-white/60 text-center mt-1.5">{chance.ev.s===0?"Bonne réponse = BUT pour FC GAB ! Mauvaise = occasion perdue…":"Bonne réponse = ARRÊT de ton gardien ! Mauvaise = BUT adverse…"}</div>
                </div>
              )}
              {chance.ev.k==="cf"&&(
                <div>
                  <div className="text-center text-[11px] font-black tracking-widest" style={stC}>{chance.ev.s===0?("COUP FRANC POUR FC GAB — dose ta frappe !"):("Coup franc adverse — "+chance.att.toUpperCase()+"le frappe !")}</div>
                  <div className="mt-2"><CFBar zone={chance.ev.zn} width={Math.max(8,Math.min(20,11+(chance.ev.s===0?(myS-opS):(opS-myS))*0.6))} attack={chance.ev.s===0} onStop={resolveCF}/></div>
                </div>
              )}
              {chance.ev.k==="head"&&(
                <div>
                  <div className="text-center text-[11px] font-black tracking-widest" style={stC}>{chance.ev.s===0?("CORNER POUR FC GAB — "+chance.att.toUpperCase()+"monte à la retombée !"):("Corner adverse — surveille la retombée de "+chance.att.toUpperCase()+" !")}</div>
                  <div className="mt-2"><HeadBall zone={chance.ev.zn} attack={chance.ev.s===0} onHit={resolveHead}/></div>
                </div>
              )}
              {chance.ev.k==="drib"&&(
                <div>
                  <div className="text-center text-[11px] font-black tracking-widest" style={stC}>{chance.ev.s===0?(" "+chance.att.toUpperCase()+"part au dribble — choisis son côté !"):(" "+chance.att.toUpperCase()+"part au dribble — choisis où intervenir !")}</div>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    <button onClick={()=>resolveDrib(0)} className="py-3.5 rounded-xl text-lg font-black text-white transition-all active:scale-95 hover:brightness-110" style={{background:"linear-gradient(160deg,#1d4ed8,#3b82f6)",border:"1px solid rgba(255,255,255,.35)",boxShadow:"0 4px 14px rgba(59,130,246,.4)"}}> GAUCHE</button>
                    <button onClick={()=>resolveDrib(1)} className="py-3.5 rounded-xl text-lg font-black text-white transition-all active:scale-95 hover:brightness-110" style={{background:"linear-gradient(160deg,#b45309,#f59e0b)",border:"1px solid rgba(255,255,255,.35)",boxShadow:"0 4px 14px rgba(245,158,11,.4)"}}>DROITE </button>
                  </div>
                  <div className="text-[9px] font-bold text-white/60 text-center mt-1.5">Le défenseur choisit un côté au hasard — s'il lit le bon, l'action est stoppée !</div>
                </div>
              )}
              {chance.ev.k==="tac"&&(
                <div>
                  <div className="text-center text-[11px] font-black tracking-widest" style={stC}>{chance.ev.s===0?("CHOIX TACTIQUE — comment "+chance.att.toUpperCase()+"finit-il l'action ?"):("CHOIX DÉFENSIF — comment stopper "+chance.att.toUpperCase()+" ?")}</div>
                  <div className="grid grid-cols-3 gap-1.5 mt-2">
                    {chance.ev.s===0?(
                      <>
                        <button onClick={()=>resolveTac(0.22)} className="py-2.5 rounded-lg text-[10px] font-black text-white transition-all active:scale-95 hover:brightness-110" style={{background:"linear-gradient(160deg,#dc2626,#f59e0b)",border:"1px solid rgba(255,255,255,.35)",boxShadow:"0 4px 10px rgba(220,38,38,.4)"}}> Frappe sèche<br/><span className="text-[8px] font-bold text-white/70">grosse lucarne ou rien</span></button>
                        <button onClick={()=>resolveTac(0.48)} className="py-2.5 rounded-lg text-[10px] font-black text-white transition-all active:scale-95 hover:brightness-110" style={{background:"linear-gradient(160deg,#059669,#34d399)",border:"1px solid rgba(255,255,255,.35)",boxShadow:"0 4px 10px rgba(16,185,129,.4)"}}> Passe en retrait<br/><span className="text-[8px] font-bold text-white/70">le choix sûr</span></button>
                        <button onClick={()=>resolveTac(0.33)} className="py-2.5 rounded-lg text-[10px] font-black text-white transition-all active:scale-95 hover:brightness-110" style={{background:"linear-gradient(160deg,#7c3aed,#a855f7)",border:"1px solid rgba(255,255,255,.35)",boxShadow:"0 4px 10px rgba(139,92,246,.4)"}}> Centre-tir<br/><span className="text-[8px] font-bold text-white/70">dans le flot</span></button>
                      </>
                    ):(
                      <>
                        <button onClick={()=>resolveTac(0.40)} className="py-2.5 rounded-lg text-[10px] font-black text-white transition-all active:scale-95 hover:brightness-110" style={{background:"linear-gradient(160deg,#1d4ed8,#3b82f6)",border:"1px solid rgba(255,255,255,.35)",boxShadow:"0 4px 10px rgba(59,130,246,.4)"}}> Bloc bas<br/><span className="text-[8px] font-bold text-white/70">fermer l'axe</span></button>
                        <button onClick={()=>resolveTac(0.52)} className="py-2.5 rounded-lg text-[10px] font-black text-white transition-all active:scale-95 hover:brightness-110" style={{background:"linear-gradient(160deg,#059669,#34d399)",border:"1px solid rgba(255,255,255,.35)",boxShadow:"0 4px 10px rgba(16,185,129,.4)"}}> Sortie<br/><span className="text-[8px] font-bold text-white/70">le gardien boxe</span></button>
                        <button onClick={()=>resolveTac(0.30)} className="py-2.5 rounded-lg text-[10px] font-black text-white transition-all active:scale-95 hover:brightness-110" style={{background:"linear-gradient(160deg,#dc2626,#f59e0b)",border:"1px solid rgba(255,255,255,.35)",boxShadow:"0 4px 10px rgba(220,38,38,.4)"}}> Anti-jeu<br/><span className="text-[8px] font-bold text-white/70">tout ou rien</span></button>
                      </>
                    )}
                  </div>
                </div>
              )}
              {(!chance.ev.k||chance.ev.k==="cage")&&(
                <div>
                  <div className="text-center text-[11px] font-black tracking-widest" style={stC}>{chance.ev.s===0?("GROSSE OCCASION — "+chance.att.toUpperCase()+"face au but !"):(" "+chance.att.toUpperCase()+"SE PRÉSENTE — ARRÊTE-LE !")}</div>
                  <div className="text-center text-[10px] text-white/70 mt-1">{chance.ev.s===0?"Choisis ta zone de frappe dans la cage !":"Choisis où plonger pour dévier la frappe !"}</div>
                  <div className="mt-2 rounded-xl p-2.5 relative" style={{border:"6px solid #f8fafc",borderTopWidth:"7px",borderBottom:"none",borderRadius:"12px 12px 5px 5px",background:"rgba(0,0,0,.45)",boxShadow:"0 8px 24px rgba(0,0,0,.55), inset 0 0 14px rgba(0,0,0,.5)"}}>
                    <div className="absolute -top-0.5 left-1/2 -translate-x-1/2 text-[9px] font-black text-white/50 tracking-widest">— LA CAGE —</div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {ZONES.map(z=>{const atk=chance.ev.s===0;return (<button key={z.id} onClick={()=>resolveChance(z.id)} className="rounded-md transition-all active:scale-90 hover:brightness-125 flex items-center justify-center" style={{height:"46px",background:atk?"rgba(251,191,36,.13)":"rgba(59,130,246,.15)",backgroundImage:"repeating-linear-gradient(90deg,rgba(255,255,255,.2) 0 1px,transparent 1px 6px),repeating-linear-gradient(0deg,rgba(255,255,255,.2) 0 1px,transparent 1px 6px)",border:"1px solid rgba(255,255,255,.35)"}}><span className="text-white/45 text-[9px] font-black">●</span></button>);})}
                    </div>
                  </div>
                </div>
              )}
              </div>
            </div>
          )}
          {chance&&chance.phase==="result"&&(
            <div className="mt-2 rounded-xl p-3 text-center" style={{background:chance.goal?(chance.ev.s===0?"rgba(220,38,38,.25)":"rgba(6,110,74,.45)"):(chance.ev.s===0?"rgba(6,110,74,.45)":"rgba(220,38,38,.25)"),border:"1px solid rgba(255,255,255,.25)"}}>
              <div className="text-3xl font-black text-white">{chance.goal?(chance.ev.s===0?"BUTTTTT !":"BUT ENCAISSÉ"):(chance.ev.s===0?"ARRÊT !":"SUPERBE ARRÊT !")}</div>
              <div className="text-[11px] font-bold text-white/85 mt-1">{chance.goal?chance.att+" fait trembler les filets !":(chance.ev.s===0?"Le gardien repousse la frappe de "+chance.att+" !":"Ton gardien dévie la frappe de "+chance.att+" !")}</div>
              {chance.goal&&<div className="text-[9px] font-bold text-white/60 mt-0.5">Conversion : gros frappe ou grosse désillusion…</div>}
              {chance.dive!==null&&chance.ev&&(
                <div className="mt-2 rounded-lg p-1.5" style={{border:"4px solid #f1f5f9",borderBottom:"none",borderRadius:"8px 8px 3px 3px",background:"rgba(0,0,0,.35)"}}>
                  <div className="grid grid-cols-4 gap-1">
                    {ZONES.map(z=>{const atk=chance.ev.s===0;const mine=atk?((chance.greens||[]).indexOf(z.id)>=0):((distZ(z.id,chance.dive))<2);return (<div key={z.id} className="rounded flex items-center justify-center" style={{height:"26px",background:mine?"rgba(34,197,94,.4)":"rgba(239,68,68,.4)",border:"1px solid "+(z.id===chance.dive?"#fbbf24":"rgba(255,255,255,.3)"),backgroundImage:"repeating-linear-gradient(90deg,rgba(255,255,255,.12) 0 1px,transparent 1px 5px),repeating-linear-gradient(0deg,rgba(255,255,255,.12) 0 1px,transparent 1px 5px)"}}>{z.id===chance.shot?<span className="text-[13px]">●</span>:(z.id===chance.dive?<span className="text-[13px]">✕</span>:null)}</div>);})}
                  </div>
                  <div className="text-[9px] font-bold text-white/60 mt-1">{chance.ev.s===0?" = tu marquais ·  = le gardien l'avait ·  = plongeon du gardien":" = ton gardien arrête ·  = but adverse ·  = frappe adverse"}</div>
                </div>
              )}
            </div>
          )}
          {cele&&(
            <div className="mt-2 rounded-xl p-4 text-center relative overflow-hidden" style={{background:cele.t===0?"linear-gradient(160deg,#b45309,#fbbf24)":"linear-gradient(160deg,#0f172a,#334155)",border:"2px solid "+(cele.t===0?"rgba(255,255,255,.5)":"rgba(148,163,184,.4)"),boxShadow:cele.t===0?"0 0 26px rgba(251,191,36,.55)":"0 0 18px rgba(0,0,0,.5)"}}>
              <style>{`@keyframes celpop{0%{transform:scale(.3) rotate(-6deg);opacity:0}55%{transform:scale(1.18) rotate(2deg)}100%{transform:scale(1) rotate(0);opacity:1}}\n@keyframes conffall{0%{transform:translateY(-10px) rotate(0);opacity:1}100%{transform:translateY(70px) rotate(240deg);opacity:0}}\n@keyframes sadshake{0%,100%{transform:translateX(0)}20%{transform:translateX(-4px)}40%{transform:translateX(4px)}60%{transform:translateX(-3px)}80%{transform:translateX(3px)}}`}</style>
              {confOn&&(cele.t===0?[0,1,2,3,4,5,6,7,8,9].map(i=>(<span key={i} className="absolute select-none" style={{left:(4+i*9.7)+"%",top:"2px",fontSize:"13px",animation:"conffall 1.5s linear "+(i*0.13)+"s infinite"}}>{["★","✦","✧","●"][i%4]}</span>)):[0,1,2,3,4,5].map(i=>(<span key={i} className="absolute select-none" style={{left:(8+i*15)+"%",top:"4px",fontSize:"12px",opacity:.55,animation:"conffall 2.2s linear "+(i*0.3)+"s infinite"}}>◦</span>)))}
              <div className="text-4xl font-black relative" style={{animation:cele.t===0?"celpop .55s ease-out":"sadshake .6s ease-in-out 2",color:"#fff",textShadow:"0 3px 12px rgba(0,0,0,.55)"}}>{cele.t===0?"BUUUT !":"BUT ENCAISSÉ"}</div>
              <div className="text-sm font-black mt-1.5 relative" style={{color:"#fff"}}>{cele.t===0?(" "+cele.s+" fait exploser le stade ! "+gh+"-"+ga):(cele.s+" marque pour "+nameOf(oppId)+"… "+gh+"-"+ga)}</div>
              <div className="text-[10px] font-bold mt-1 relative" style={{color:cele.t===0?"rgba(255,255,255,.85)":"rgba(203,213,225,.8)"}}>{cele.m}' · {cele.t===0?"Quelle frappe de gala ! ":"Le public retient son souffle… "}</div>
            </div>
          )}
          {pens==="run"&&(<PensGame oppId={oppId} onDone={(r)=>setPens(r)} />)}
          {!chance&&!cele&&pens!=="run"&&(
            <div className="mt-2 rounded-xl p-2 min-h-[58px] bg-black/25">
              {feed.length===0&&<div className="text-[10px] text-white/40 text-center mt-3">Coup d'envoi !</div>}
              {feed.map((f,i)=>(<div key={i} className={"text-[11px] font-bold "+(i===0?"text-white":"text-white/50")} style={{lineHeight:1.6}}>{f}</div>))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function MatchView({eco,setEco,mtab,setMtab}){
  const career=eco.career;
  const lgN=career?(career.lg||"PL"):"PL";
  const lgName=((LEAGUES.find(l=>l.id===lgN)||{}).name)||"Premier League";
  const cupN=(key)=>cupName(lgN,key);
  const [pick,setPick]=useState(null);
  const [stadOpen,setStadOpen]=useState(false);
  useEffect(()=>{
    try{
      if(!career)return;
      const nmW=nextMatch(career);
      if(!nmW)return;
      let anth="boss"; try{ const a=localStorage.getItem("paniniAnthem"); if(a&&a!=="aucun"&&a!=="boss")anth=a; }catch(e){}
      warmChant(anth);
      if(nmW.m.comp==="pl"){ const o=plOpp(career,nmW.m.day); warmChant(o.opp); }
      else if(nmW.m.comp==="ucl"&&nmW.m.kind==="g"){ const o=uclGroupOpp(career.cups.ucl,nmW.m.md); warmChant(o.opp); }
      else if(nmW.m.comp!=="ucl"){ const kn=bossDrawOpp(career.cups[nmW.m.comp]||{}); if(kn)warmChant(kn); }
      else { const kn=bossDrawOpp(career.cups.ucl||{}); if(kn)warmChant(kn); }
    }catch(e){}
  },[career&&career.calIdx]);
  useEffect(()=>{ if(!career)return; const fixed=plRepair(career)||career; let ch=false; if(fixed.cups&&fixed.cups.ucl&&fixed.cups.ucl.stage==="group"){ fixed.cups.ucl=null; fixed.cal=fixed.cal.filter(m=>m.comp!=="ucl"); ch=true; } if(fixed.cups&&fixed.cups.ucl&&!fixed.cups.ucl.comp){ fixed.cups.ucl.comp="ucl"; ch=true; } if(fixed.cups&&fixed.cups.ucl&&fixed.cups.ucl.stage==="league"&&!(fixed.cups.ucl.gFix||[])[fixed.cups.ucl.md]){try{uclFix(fixed.cups.ucl,fixed.cups.ucl.md);}catch(e){}ch=true;} if(syncCupRounds(fixed))ch=true; if(syncUcl(fixed))ch=true; if(ch){ setEco(e=>({...e,career:fixed})); } },[career]);
  const xi=xiStrength();const ready=xi.n===11;
  const [live,setLive]=useState(null);
  const [legend,setLegend]=useState(null);
  const [bdOpen,setBdOpen]=useState(false);
  const [bdDemo,setBdDemo]=useState(false);
  const [draw,setDraw]=useState(null);
  const [showDraw,setShowDraw]=useState(null);
  const [res,setRes]=useState(null);
  useEffect(()=>{try{const s=localStorage.getItem(LIVE_KEY);if(s){const o=JSON.parse(s);if(o&&o.oppId&&o.min<90){
      let ok=false; try{ const nm=nextMatch(career); if(nm){ if(nm.m.comp==="pl"){ const op=plOpp(career,nm.m.day); ok=(!o.isCup)&&o.oppId===op.opp; } else if(nm.m.comp==="ucl"){ ok=o.isCup===(nm.m.kind==="k"); } else { ok=!!o.isCup; } } }catch(e2){ok=false;}
      if(ok){ setLive({oppId:o.oppId,label:o.label,isCup:o.isCup,home:o.home!==false}); } else { try{localStorage.removeItem(LIVE_KEY);}catch(e3){} }
    }}}catch(e){}},[]);
  function todayStr(){const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
  const today=todayStr();
  const plays=(eco.plays&&eco.plays.d===today)?eco.plays.n:0;
  const slowM=(()=>{ try{ return localStorage.getItem("paniniMatchSpeed")==="slow"; }catch(e){ return false; } })();
  const diffB=(()=>{ try{ const v=parseInt(localStorage.getItem("paniniDiff")||"0",10); return isNaN(v)?0:v; }catch(e){ return 0; } })();
  const hideS=(()=>{ try{ return localStorage.getItem("paniniHideStr")==="1"; }catch(e){ return false; } })();

  if(!career){
    return (
      <div className="w-full mx-auto p-4 pb-24">
        <div className="rounded-2xl p-6 text-center" style={{background:"linear-gradient(135deg,#7f1d1d,#312e81 55%,#1e1b4b)",boxShadow:"0 10px 30px rgba(0,0,0,.45)"}}>
          <div className="text-5xl mb-2" style={{color:"#fbbf24"}}>★</div>
          <div className="text-2xl font-black text-white">CARRIÈRE MANAGER</div>
          <div className="text-[13px] font-black text-amber-300 mt-1">SAISON 2026/27 · 5 CHAMPIONNATS AU CHOIX</div>
          <div className="text-[12px] text-white/70 mt-3 max-w-md mx-auto">Ton équipe — le <b>FC GAB </b> — joue dans le championnat de ton choix, renouvelé à chaque début de saison : Premier League, La Liga, Serie A, Bundesliga ou Ligue 1. Championnat complet, 2 coupes nationales du pays, et les compétitions européennes : <b>Top 4</b> → Ligue des Champions, <b>5e-6e</b> (ou coupe) → Europa, <b>7e</b> (ou coupe) → Conference. Ta qualification est conservée même si tu changes de championnat !</div>
          <div className="text-[11px] text-white/50 mt-2">Simulation en direct ~2 min · Championnat : victoire 2000, nul 700, défaite 300 · Coupe : victoire 3000</div>
          <button onClick={()=>setPick({mode:"start"})} className="mt-4 px-6 py-2.5 rounded-full font-black text-sm" style={{background:"linear-gradient(90deg,#dc2626,#f59e0b)",color:"#fff",boxShadow:"0 0 20px rgba(245,158,11,.5)"}}>CHOISIR UN CHAMPIONNAT</button>
          {!ready&&<div className="text-[11px] text-amber-300 mt-3"> Il te faut 11 titulaires dans  MA COMPO pour jouer les matchs.</div>}
        </div>
      </div>
    );
  }

  function applyPick(lg){
    if(pick&&pick.mode==="next"){
      setEco(e=>{const L=e.legacy||{n:0,cup:[]};const y=L.n+1;const ssc=career.ssc||{};const sTop=Object.keys(ssc).sort((a,b)=>ssc[b]-ssc[a])[0];const H3=e.hof||{};const pts2=career.table.boss.pts;
        return {...e,legacy:{n:y,cup:L.cup.concat([{y:y,lg:career.lg||"PL",pos:myPos,pts:pts2,gf:career.table.boss.gf,ga:career.table.boss.ga,car:career.cups.car.won,fa:career.cups.fa.won,eu:career.cups.ucl&&career.cups.ucl.won?career.cups.ucl.comp:null,bd:career.bd,sc:sTop?{n:sTop,g:ssc[sTop]}:null}])},career:newCareer(ecN,lg),hof:{...H3,bp:(!H3.bp||pts2>H3.bp.pts)?{y:y,pts:pts2}:H3.bp}};});
    }else{
      setEco(e=>({...e,career:newCareer(null,lg)}));
    }
    setPick(null);
  }

  const nm=nextMatch(career);
  const rows=sortTable(career.table);
  const myPos=rows.findIndex(r=>r.id==="boss")+1;
  const ecN=euroComp(myPos,career.cups.fa.won,career.cups.car.won);
  const prize=Math.max(1000,21000-myPos*1000);
  // Cérémonie du Ballon d'Or : en octobre (PL J8+) de chaque saison, résultats sur la saison dernière.
  const bdDue=(()=>{ if(!career||career.bdDone||live||draw)return false; const L=eco.legacy; if(!L||!L.cup||!L.cup.length)return false; const m=(career.cal||[]).slice(career.calIdx||0).find(x=>x.comp==="pl"); return !!(m&&m.day>=8); })();
  const up=[];
  {let i=career.calIdx;while(i<career.cal.length&&up.length<6){const m=career.cal[i];if(m.comp==="pl"){const o=plOpp(career,m.day);up.push("J"+m.day+" · "+lgName+" · "+(o.home?"vs ":"@ ")+badgeOf(o.opp)+" "+nameOf(o.opp));}else if(m.comp==="ucl"&&career.cups.ucl&&career.cups.ucl.alive){const u2=career.cups.ucl;if(m.kind==="g"&&u2.stage==="league"){const o=uclGroupOpp(u2,m.md);up.push(ENAME[u2.comp][0]+" · Ligue J"+(m.md+1)+" · "+(o.home?"vs ":"@ ")+badgeOf(o.opp)+" "+nameOf(o.opp));}else if(u2.stage==="ko"&&u2.round===m.rnd){const kn=bossDrawOpp(u2);up.push(ENAME[u2.comp][0]+" · "+UCL_ROUNDS[u2.round]+(kn?" · vs "+badgeOf(kn)+" "+nameOf(kn):" · tirage au sort"));}}else if(career.cups[m.comp].alive){const kn=bossDrawOpp(career.cups[m.comp]);up.push(cupN(m.comp)+" · "+(m.comp==="car"?CAR_ROUNDS[career.cups[m.comp].round]:faRound(career.cups[m.comp]))+(kn?" · vs "+badgeOf(kn)+" "+nameOf(kn):" · tirage au sort"));}i++;}}

  function startMatch(){
    if(!nm||!ready)return;
    if(nm.m.comp==="pl"){const o=plOpp(career,nm.m.day);launch(o.opp,o.home,lgName+" · Journée "+nm.m.day+" · "+(o.home?"DOMICILE":"EXTÉRIEUR"),false);}
    else if(nm.m.comp==="ucl"){const u3=career.cups.ucl;
      if(nm.m.kind==="g"){const o=uclGroupOpp(u3,nm.m.md);launch(o.opp,o.home,ENAME[u3.comp][1]+" · Phase de ligue · J"+(nm.m.md+1)+" · "+(o.home?"DOMICILE":"EXTÉRIEUR"),false);}
      else{const known=bossDrawOpp(u3);if(known){launch(known,R()<0.5,ENAME[u3.comp][1]+" · "+UCL_ROUNDS[u3.round],true);}}
    }
    else{const cup=career.cups[nm.m.comp];const known=bossDrawOpp(cup);
      if(known){launch(known,R()<0.5,cupN(nm.m.comp)+" · "+(nm.m.comp==="car"?CAR_ROUNDS[cup.round]:faRound(cup)),true);}
      else{setDraw(englishPool(cup.pool));}
    }
  }
  function launch(oppId,home,label,cup){
    setEco(e=>({...e,plays:{d:today,n:plays+1}}));
    setDraw(null);
    setLive({oppId:oppId,label:label,home:home,isCup:cup===true});
  }
  function endMatch(r){
    const nm2=nextMatch(career);
    const c2=JSON.parse(JSON.stringify(career));
    const userWin=r.gm>r.go||(r.gm===r.go&&r.pens==="W");
    const resc=r.gm>r.go?"W":(r.gm===r.go?(r.pens==="W"?"W":"D"):"L");
    if(r.go===0){let k=null;const stx=loadXIRaw();(FORMATIONS[stx.form]||FORMATIONS["4-3-3"]).forEach((s,i)=>{if(s.p==="G"&&stx.slots[i]){const gk=playerById(stx.slots[i]);if(gk)k=gk.name;}});const kn=k||"Gardien";setEco(e=>{const cs={...(e.cs||{})};cs[kn]=(cs[kn]||0)+1;return {...e,cs:cs};});}
    setEco(e=>{const o={};Object.keys(e.out||{}).forEach(k=>{if((e.out||{})[k]>1)o[k]=e.out[k]-1;});return {...e,out:o};});
    let rw=0;
    if(nm2.m.comp==="pl"){
      const o=plOpp(c2,nm2.m.day);
      updEntry(c2.table.boss,r.gm,r.go);updEntry(c2.table[o.opp],r.go,r.gm);
      const results=[o.home?{h:"boss",a:o.opp,gh:r.gm,ga:r.go}:{h:o.opp,a:"boss",gh:r.go,ga:r.gm}];
      c2.fixtures[nm2.m.day-1].forEach(p=>{const a=p[0],b=p[1];if(a==="boss"||b==="boss")return;const gg=goalsFor(clubStrength(clubOf(a)),clubStrength(clubOf(b)));updEntry(c2.table[a],gg[0],gg[1]);updEntry(c2.table[b],gg[1],gg[0]);results.push({h:a,a:b,gh:gg[0],ga:gg[1]});});
      c2.lastMd={day:nm2.m.day,results:results};
      rw=COIN_PL[r.gm>r.go?"W":r.gm===r.go?"D":"L"];
    }else if(nm2.m.comp==="ucl"){
      const u4=c2.cups.ucl;
      if(nm2.m.kind==="g"&&u4.stage==="league"){
        const o=uclGroupOpp(u4,u4.md);
        updEntry(u4.table["boss"],r.gm,r.go);updEntry(u4.table[o.opp],r.go,r.gm);
        rw=r.gm>r.go?COIN_UCL.GW:r.gm===r.go?COIN_UCL.GD:COIN_UCL.GL;
        const q=uclSimOthers(c2);
        if(q&&(q.top8||q.top24)){rw+=UCL_QUAL_BONUS;if(q.top8)rw+=UCL_TOP8_BONUS;}
        syncUcl(c2);
      }else{
        const isFinal=u4.round===4;
        simCupRound(c2,"ucl",userWin,live.oppId);
        if(userWin&&u4.round===1&&!u4.r16Done){u4.pool=u4.direct8.concat(u4.pool);u4.r16Done=true;}
        rw=userWin?COIN_UCL.KW+(isFinal?UCL_FINAL_BONUS:0):COIN_UCL.KL;
        if(isFinal&&userWin)u4.won=true;
        if(userWin&&!u4.won&&u4.alive&&u4.pool.length>1){ predrawCup(u4); setShowDraw({key:"ucl"}); }
        syncUcl(c2);
      }
    }else{
      const key=nm2.m.comp;const cup=c2.cups[key];
      const isFinal=cup.round===(cup.fr||3);
      simCupRound(c2,key,userWin,live.oppId);
      rw=userWin?COIN_CUP.W+(isFinal?CUP_FINAL_BONUS:0):COIN_CUP.L;
      if(isFinal&&userWin)cup.won=true;
      if(userWin&&!cup.won&&cup.alive&&cup.pool.length>1){ predrawCup(cup); setShowDraw({key:key}); }
    }
    c2.log.push({label:live.label,opp:live.oppId,gm:r.gm,go:r.go,r:resc,pens:r.pens});
    c2.calIdx=nm2.idx+1;
    syncCupRounds(c2);
    if(!nextMatch(c2))c2.done=true;
    const isDerby=derbyIds(career.lg).indexOf(live.oppId)>=0;
    if(isDerby&&userWin)rw*=2;
    const ext=eco.ext||{};
    if(live.home!==false){ rw+=[0,750,1500,3000][ext.vip||0]; rw=rw*(1+[0,0.10,0.20][ext.roof||0]); }
    if(nm2.m.comp!=="pl")rw=rw*(1+[0,0.05,0.12][ext.screen||0]);
    rw=Math.round(rw*stadiumMult(eco.stadium));
    const apAdd={};const stL=loadXIRaw();(FORMATIONS[stL.form]||FORMATIONS["4-3-3"]).forEach((s,i)=>{const pid=stL.slots[i];if(!pid)return;const pl=playerById(pid);if(!pl)return;apAdd[pl.name]=(apAdd[pl.name]||0)+1;});
    let bsH=0,curH=0;(c2.log||[]).forEach(l=>{const w2=l.r==="W"||(l.r==="D"&&l.pens==="W");curH=w2?curH+1:0;if(curH>bsH)bsH=curH;});
    setEco(e=>{const H2=e.hof||{};const nd=r.gm-r.go;const bw=(nd>0&&(!H2.bw||nd>H2.bw.d))?{d:nd,gm:r.gm,go:r.go,opp:live.oppId,label:live.label}:H2.bw;
      const h2h={...(e.h2h||{})};if(!h2h[live.oppId])h2h[live.oppId]={w:0,d:0,l:0};if(resc==="W")h2h[live.oppId].w++;else if(resc==="D")h2h[live.oppId].d++;else h2h[live.oppId].l++;
      const der={...(e.derby||{w:0,tot:0})};if(isDerby){der.tot=(der.tot||0)+1;if(userWin)der.w=(der.w||0)+1;}
      const app={...(e.app||{})};Object.keys(apAdd).forEach(n=>{app[n]=(app[n]||0)+apAdd[n];});
      const lg=[...(e.legends||[])];Object.keys(app).forEach(n=>{ if(app[n]>=50&&lg.indexOf(n)<0)lg.push(n); });
      return {...e,coins:(e.coins||0)+rw,career:c2,h2h:h2h,derby:der,app:app,legends:lg,hof:{...H2,bw:bw,streak:Math.max(H2.streak||0,bsH),tot:{m:((H2.tot&&H2.tot.m)||0)+1,w:((H2.tot&&H2.tot.w)||0)+(resc==="W"?1:0),d:((H2.tot&&H2.tot.d)||0)+(resc==="D"?1:0),l:((H2.tot&&H2.tot.l)||0)+(resc==="L"?1:0),gf:((H2.tot&&H2.tot.gf)||0)+r.gm,ga:((H2.tot&&H2.tot.ga)||0)+r.go}}};});
    setLive(null);
    const newLeg=Object.keys(eco.app||{}).concat(Object.keys(apAdd)).filter((n,idx,arr)=>arr.indexOf(n)===idx&&((eco.app||{})[n]||0)+(apAdd[n]||0)>=50&&(eco.legends||[]).indexOf(n)<0);
    if(newLeg.length)setLegend(newLeg[0]);
    setRes({gm:r.gm,go:r.go,rw:rw,label:live.label,userWin:userWin,pens:r.pens,st:r.st,opp:live.oppId,isCup:nm2.m.comp==="car"||nm2.m.comp==="fa"||(nm2.m.comp==="ucl"&&nm2.m.kind==="k")});
  }

  return (
    <div className="w-full mx-auto p-4 pb-24">
      {/* SOUS-ONGLETS */}
      <div className="flex gap-1.5 mb-3">
        {[[ "pl",lgName.toUpperCase()]].concat(career.cups.ucl?[[ "ucl",ENAME[career.cups.ucl.comp][0]+" "+ENAME[career.cups.ucl.comp][1]]]:[]).concat([[ "car",cupN("car").toUpperCase()],[ "fa",cupN("fa").toUpperCase()],[ "leg","PALMARÈS"]]).map(t=>(<button key={t[0]} onClick={()=>setMtab(t[0])} className="flex-1 py-2 rounded-xl text-[11px] font-black transition-all active:scale-95" style={mtab===t[0]?{background:t[0]==="ucl"?"linear-gradient(90deg,#14357f,#2563eb)":"linear-gradient(90deg,#dc2626,#f59e0b)",color:"#fff",boxShadow:"0 0 16px "+(t[0]==="ucl"?"rgba(37,99,235,.5)":"rgba(245,158,11,.45)")}:{background:"rgba(255,255,255,.06)",color:"rgba(255,255,255,.65)",border:"1px solid rgba(255,255,255,.12)"}}>{t[1]}</button>))}
      </div>
      {/* BANNIÈRE BALLON D'OR (octobre) */}
      {bdDue&&!bdOpen&&(
        <button onClick={()=>setBdOpen(true)} className="w-full mb-3 rounded-2xl px-4 py-3 text-left relative overflow-hidden" style={{background:"linear-gradient(135deg,#7c2d12,#fbbf24 55%,#fde68a)", boxShadow:"0 0 26px rgba(251,191,36,.55)"}}>
          <div className="absolute inset-0" style={{background:"repeating-linear-gradient(45deg, rgba(255,255,255,.10) 0 6px, transparent 6px 12px)"}}/>
          <div className="relative text-base font-black text-amber-950"> CÉRÉMONIE DU BALLON D'OR — C'EST CE SOIR !</div>
          <div className="relative text-[11px] font-black text-amber-900">Les résultats de la saison dernière sont tombés · Découvre le TOP 30 mondial →</div>
        </button>
      )}
      {bdOpen&&<BallonCeremony eco={eco} setEco={setEco} onClose={()=>setBdOpen(false)}/>}
      {bdDemo&&<BallonCeremony eco={eco} setEco={setEco} demo={true} onClose={()=>setBdDemo(false)}/>}
      {/* HERO */}
      <div className="relative rounded-2xl overflow-hidden mb-3 p-4" style={{background:"linear-gradient(135deg,#7f1d1d 0%,#312e81 55%,#1e1b4b 100%)",boxShadow:"0 10px 30px rgba(0,0,0,.45)"}}>
        <div className="absolute inset-0" style={{background:"radial-gradient(circle at 20% 10%, rgba(250,204,21,.22), transparent 45%)"}}/>
        <div className="relative flex items-center gap-4">
          <div className="flex-1 min-w-0">
            <div className="text-lg font-black text-white tracking-wide"> CARRIÈRE — {lgName.toUpperCase()}</div>
            <div className="text-[11px] font-bold text-white/80">{lgN==="PL"?" FC GAB (à la place de Hull City)":" FC GAB · "+lgName} · {nm?("Prochain match : "+(nm.m.comp==="pl"?("J"+nm.m.day):"coupe")):"Saison terminée"} · Matchs joués aujourd'hui : {plays}</div>
          </div>
          <div className="text-center rounded-2xl px-4 py-2 shrink-0" style={{background:"linear-gradient(160deg,#fbbf24,#d97706)",boxShadow:"0 0 20px rgba(251,191,36,.45)"}}>
            <div className="text-3xl font-black text-white leading-none">{myPos}<span className="text-sm text-white/70">e</span></div>
            <div className="text-[9px] font-black tracking-widest text-white/90">{career.table.boss.pts} PTS</div>
          </div>
        </div>
      </div>

      {/* TIRAGE AU SORT EUROPÉEN (début de saison) */}
      {career.cups.ucl&&career.cups.ucl.stage==="league"&&!career.cups.ucl.drawSeen&&<EuroDraw u={career.cups.ucl} onDone={()=>setEco(e=>({...e,career:{...e.career,cups:{...e.career.cups,ucl:{...e.career.cups.ucl,drawSeen:true}}}}))}/>}

      {/* FIN DE SAISON — RÉCAP */}
      {!nm&&(()=>{const L=career.log||[];const tb=career.table.boss;
        const nbV=L.filter(l=>l.r==="W").length,nbN=L.filter(l=>l.r==="D").length,nbL=L.filter(l=>l.r==="L").length;
        const csS=L.filter(l=>l.go===0).length;
        const der=derbyIds(career.lg);const dTot=L.filter(l=>der.indexOf(l.opp)>=0).length;const dW=L.filter(l=>der.indexOf(l.opp)>=0&&l.r==="W").length;
        let bs=0,cur=0,bw=null;L.forEach(l=>{const w=l.r==="W";cur=w?cur+1:0;if(cur>bs)bs=cur;const d=l.gm-l.go;if(!bw||d>(bw.gm-bw.go))bw=l;});
        const ssc=career.ssc||{};const sTop=Object.keys(ssc).sort((a,b)=>ssc[b]-ssc[a])[0];
        const recPts=(eco.hof&&eco.hof.bp)?eco.hof.bp.pts:0;const newRec=tb.pts>recPts;
        const Tile=(t,v,c)=>(<div className="rounded-xl px-2 py-2 text-center" style={{background:"rgba(0,0,0,.28)",border:"1px solid rgba(255,255,255,.1)"}}><div className="text-[9px] font-black tracking-widest text-white/50">{t}</div><div className="text-[14px] font-black" style={{color:c||"#fff"}}>{v}</div></div>);
        return (
        <div className="rounded-2xl p-5 mb-3 text-center" style={{background:"linear-gradient(135deg,#78350f,#b45309 60%,#fbbf24)",boxShadow:"0 0 30px rgba(251,191,36,.4)"}}>
          <div className="text-[10px] font-black tracking-[.4em] text-amber-950/80">SAISON {((eco.legacy&&eco.legacy.n)||0)+1} EN REVUE · {lgName.toUpperCase()}</div>
          <div className="text-4xl mb-1">{myPos===1?"★":(career.cups.car.won||career.cups.fa.won)?"◆":"—"}</div>
          <div className="text-xl font-black text-white">{myPos===1?("CHAMPION — "+lgName.toUpperCase()+" !"):"SAISON TERMINÉE — "+myPos+"e"}</div>
          {newRec&&myPos!==1&&<div className="inline-block mt-1 px-3 py-0.5 rounded-full text-[10px] font-black" style={{background:"rgba(0,0,0,.35)",color:"#fde68a"}}>NOUVEAU RECORD DE POINTS : {tb.pts} PTS</div>}
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-8 gap-1.5 mt-3">
            {Tile("POINTS",tb.pts,"#fde68a")}
            {Tile("V · N · D",nbV+" · "+nbN+" · "+nbL)}
            {Tile("BUTS POUR",tb.gf)}
            {Tile("BUTS CONTRE",tb.ga)}
            {Tile("SÉRIE MAX",bs)}
            {Tile("CLEAN SHEETS",csS)}
            {Tile("DERBIS",dTot?dW+"/"+dTot:"—")}
            {Tile("GROSSE VICT.",bw&&bw.gm-bw.go>0?bw.gm+"-"+bw.go:"—")}
          </div>
          <div className="flex flex-wrap justify-center gap-1.5 mt-2">
            {career.cups.car.won&&<span className="px-2.5 py-1 rounded-full text-[10px] font-black text-white" style={{background:"rgba(0,0,0,.35)"}}>{cupN("car")} GAGNÉE</span>}
            {career.cups.fa.won&&<span className="px-2.5 py-1 rounded-full text-[10px] font-black text-white" style={{background:"rgba(0,0,0,.35)"}}>{cupN("fa")} GAGNÉE</span>}
            {career.cups.ucl&&career.cups.ucl.won&&<span className="px-2.5 py-1 rounded-full text-[10px] font-black text-white" style={{background:"rgba(0,0,0,.35)"}}>{ENAME[career.cups.ucl.comp][1]} GAGNÉE</span>}
            {career.bd&&<span className="px-2.5 py-1 rounded-full text-[10px] font-black text-white" style={{background:"rgba(0,0,0,.35)"}}>BALLON D'OR : {career.bd}</span>}
            {sTop&&<span className="px-2.5 py-1 rounded-full text-[10px] font-black text-white" style={{background:"rgba(0,0,0,.35)"}}>BUTEUR DE LA SAISON : {sTop} ({ssc[sTop]})</span>}
            {ecN&&<span className="px-2.5 py-1 rounded-full text-[10px] font-black text-white" style={{background:"rgba(0,0,0,.35)"}}>{ENAME[ecN][0]} QUALIFIÉ POUR LA {ENAME[ecN][1]}</span>}
          </div>
          <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-full" style={{background:"rgba(0,0,0,.28)",border:"1px solid rgba(255,255,255,.15)"}}>
            <span className="text-[11px] font-black text-white">{(STADIUMS[eco.stadium||0]||STADIUMS[0]).n.toUpperCase()} · {((STADIUMS[eco.stadium||0]||STADIUMS[0]).cap+standExtra(eco.ext)).toLocaleString("fr-FR")} PLACES · PRIMES ×{String((STADIUMS[eco.stadium||0]||STADIUMS[0]).mult).replace(".",",")}</span>
            {STADIUMS[(eco.stadium||0)+1]&&<button onClick={()=>setStadOpen(true)} className="px-2.5 py-1 rounded-full text-[10px] font-black" style={{background:"linear-gradient(90deg,#059669,#34d399)",color:"#04120b"}}>AGRANDIR</button>}
          </div>
          <div className="mt-3">
          {!career.prizeTaken?(
            <button onClick={()=>setEco(e=>({...e,coins:(e.coins||0)+prize,career:{...e.career,prizeTaken:true}}))} className="mt-1 px-6 py-2 rounded-full font-black text-sm bg-white" style={{color:"#b45309",boxShadow:"0 4px 14px rgba(0,0,0,.3)"}}> RÉCUPÉRER LA PRIME : {prize.toLocaleString("fr-FR")} CRÉDITS</button>
          ):(
            <button onClick={()=>setPick({mode:"next"})} className="mt-3 px-6 py-2 rounded-full font-black text-sm bg-black/40 text-white border border-white/30"> NOUVELLE SAISON — CHOISIS TON CHAMPIONNAT{ecN?" · "+ENAME[ecN][0]+" "+ENAME[ecN][1]+" CONSERVÉE !":""}</button>
          )}
          </div>
        </div>
        );})()}

      {/* RÉSULTAT DU MATCH */}
      {res&&!live&&(
        <div className="rounded-2xl p-5 mb-3 text-center" style={{background:res.userWin?"linear-gradient(135deg,#065f46,#059669)":(res.gm===res.go?"linear-gradient(135deg,#334155,#64748b)":"linear-gradient(135deg,#7f1d1d,#b91c1c)"),boxShadow:"0 10px 26px rgba(0,0,0,.45)"}}>
          <div className="text-[11px] font-black text-white/80 tracking-widest">{res.label}</div>
          <div className="text-4xl font-black text-white my-1">{res.gm} – {res.go}{res.pens?<span className="text-base text-white/80"> (tab)</span>:""}</div>
          <div className="text-[12px] font-bold text-white/90">{res.userWin?"VICTOIRE !":res.gm===res.go?(res.pens==="W"?"Qualifié aux tirs au but !":"Match nul"):"Défaite"}{res.isCup&&!res.userWin?" · ÉLIMINÉ DE LA COUPE":""}</div>
          <div className="mt-2 inline-block px-4 py-1 rounded-full text-[12px] font-black" style={{background:"rgba(0,0,0,.35)", color:"#fbbf24"}}>+{res.rw} </div>
          {res.st&&(()=>{const s=res.st;return (
            <div className="mt-3 rounded-xl bg-black/35 border border-white/15 p-3">
              <div className="flex items-center justify-between text-[9px] font-black text-white/50 tracking-widest mb-2"><span> FC GAB</span><span> STATS DU MATCH</span><span className="flex items-center gap-1">{nameOf(res.opp)} <Bdg id={res.opp} size={10}/></span></div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[11px] font-black text-white w-9 text-right">{s.p}%</span>
                <div className="flex-1 h-2.5 rounded-full overflow-hidden flex bg-red-800/70">
                  <div className="h-full" style={{width:s.p+"%", background:"linear-gradient(90deg,#fbbf24,#f59e0b)"}}/>
                </div>
                <span className="text-[11px] font-black text-white w-9">{100-s.p}%</span>
              </div>
              <div className="text-[8px] font-black text-white/40 tracking-widest text-center mb-1.5">POSSESSION</div>
              {[["TIRS",s.my.sh,s.op.sh],["TIRS CADRÉS",s.my.on,s.op.on],["CORNERS",s.my.co,s.op.co],["CARTONS ROUGES",s.my.red,s.op.red]].map(rw2=>(
                <div key={rw2[0]} className="flex items-center gap-2 py-0.5">
                  <div className="w-9 text-right text-[11px] font-black text-white">{rw2[1]}</div>
                  <div className="flex-1 flex items-center justify-center gap-1 h-4 rounded-md bg-white/5">
                    <div className="flex-1 h-1 bg-amber-400/80 rounded-full" style={{maxWidth:Math.min(48,(rw2[1]/Math.max(1,rw2[1]+rw2[2]))*100)+"%"}}/>
                    <span className="text-[9px] font-black text-white/60 tracking-widest">{rw2[0]}</span>
                    <div className="flex-1 h-1 bg-red-500/70 rounded-full" style={{maxWidth:Math.min(48,(rw2[2]/Math.max(1,rw2[1]+rw2[2]))*100)+"%"}}/>
                  </div>
                  <div className="w-9 text-[11px] font-black text-white">{rw2[2]}</div>
                </div>
              ))}
            </div>
          );})()}
          <div className="mt-3"><button onClick={()=>{setRes(null);}} className="px-5 py-1.5 rounded-full text-[11px] font-black text-white bg-white/20 border border-white/35">{res.isCup&&res.userWin?"VOIR LE TIRAGE →":"SUIVANT →"}</button></div>
        </div>
      )}

      {/* PROCHAIN MATCH */}
      {nm&&!res&&nm.m.comp===mtab&&(()=>{let oppId=null,home=true,sub,badge="?";
        if(nm.m.comp==="pl"){const o=plOpp(career,nm.m.day);oppId=o.opp;home=o.home;sub=lgName+" · Journée "+nm.m.day+" · "+(home?"DOMICILE":"EXTÉRIEUR");badge=badgeOf(oppId);}
        else if(nm.m.comp==="ucl"){const u5=career.cups.ucl;
          if(nm.m.kind==="g"){const o=uclGroupOpp(u5,nm.m.md);oppId=o.opp;home=o.home;sub=ENAME[u5.comp][0]+" "+ENAME[u5.comp][1]+" · Phase de ligue · J"+(nm.m.md+1)+"/8 · "+(home?"DOMICILE":"EXTÉRIEUR");badge=badgeOf(oppId);}
          else{const known=bossDrawOpp(u5);oppId=known;sub=ENAME[u5.comp][0]+" "+ENAME[u5.comp][1]+" · "+UCL_ROUNDS[u5.round]+(known?"":" · tirage au sort");badge=oppId?badgeOf(oppId):"?";}
        }
        else{const cuD=career.cups[nm.m.comp];const known=bossDrawOpp(cuD);oppId=known;sub="Coupe · "+(nm.m.comp==="car"?CAR_ROUNDS[cuD.round]:faRound(cuD))+(known?"":" · adversaire au tirage");badge=oppId?badgeOf(oppId):"?";}
        const opS=oppId?(clubStrength(clubOf(oppId))+diffB):null;
        const blocked=!ready;
        return (
          <div className="rounded-2xl p-4 mb-3 bg-white/5 border border-white/10">
            <div className="text-[10px] font-black text-white/60 tracking-widest mb-2">{sub}</div>
            {oppId&&derbyIds(career.lg).indexOf(oppId)>=0&&(<div className="inline-block px-3 py-1 rounded-full text-[10px] font-black mb-2" style={{background:"linear-gradient(90deg,#dc2626,#f59e0b)",color:"#fff",boxShadow:"0 0 14px rgba(245,158,11,.45)"}}>DERBY — PRIME DE VICTOIRE DOUBLÉE</div>)}
            <div className="flex items-center gap-3">
              <div className="text-center flex-1 min-w-0">
                <div className="text-3xl">{home===false?badge:"★"}</div>
                <div className="text-[12px] font-black text-white truncate">{home===false?(oppId?nameOf(oppId):"TIRAGE"):"FC GAB"}</div>
                <div className="text-[10px] text-white/60">{home===false?(oppId?(hideS?"Force ???":("Force "+opS.toFixed(1))):"???"):(ready?("Force "+bossStr().toFixed(1)):"—")}</div>
                <div className="text-[9px] font-black text-amber-300 mt-0.5">DOMICILE</div>
              </div>
              <div className="text-xl font-black text-amber-400">VS</div>
              <div className="text-center flex-1 min-w-0">
                <div className="text-3xl">{home===false?"★":<Bdg id={oppId} size={26}/>}</div>
                <div className="text-[12px] font-black text-white truncate">{home===false?"FC GAB":(oppId?nameOf(oppId):"TIRAGE AU SORT")}</div>
                <div className="text-[10px] text-white/60">{home===false?(ready?("Force "+bossStr().toFixed(1)):"—"):(oppId?(hideS?"Force ???":("Force "+opS.toFixed(1))):"???")}</div>
                <div className="text-[9px] font-black text-amber-300 mt-0.5">EXTÉRIEUR</div>
              </div>
            </div>
            <div className="mt-2 text-center text-[10px] font-black text-white/70 tracking-wide">{home===false?(oppId?stadiumOf(oppId)[0]:"TIRAGE AU SORT"):((STADIUMS[eco.stadium||0]||STADIUMS[0]).n.toUpperCase()+" · "+((STADIUMS[eco.stadium||0]||STADIUMS[0]).cap+standExtra(eco.ext)).toLocaleString("fr-FR")+" PLACES · PRIMES ×"+String((STADIUMS[eco.stadium||0]||STADIUMS[0]).mult).replace(".",","))}</div>
            {oppId&&<div className="mt-1 text-center text-[9px] font-bold italic text-white/55"> « {home===false?fanOf(oppId):fanOf("boss")} »</div>}
            {oppId&&(()=>{const h=eco.h2h&&eco.h2h[oppId];return (<div className="mt-1 text-center text-[9px] font-black tracking-widest" style={{color:h?"rgba(255,255,255,.65)":"rgba(255,255,255,.4)"}}>FACE-À-FACE : {h?(h.w+" V · "+h.d+" N · "+h.l+" D"):"PREMIÈRE CONFRONTATION"}</div>);})()}
            {!ready&&<div className="mt-2 text-center text-[11px] font-bold text-amber-300"> Il te faut 11 titulaires dans  MA COMPO.</div>}
            <button onClick={startMatch} disabled={blocked} className="w-full mt-3 py-2 rounded-full font-black text-sm" style={blocked?{background:"rgba(255,255,255,.12)",color:"rgba(255,255,255,.4)"}:{background:"linear-gradient(90deg,#dc2626,#f59e0b)",color:"#fff",boxShadow:"0 0 18px rgba(245,158,11,.5)"}}>{!ready?"IL TE FAUT 11 TITULAIRES":("JOUER LE MATCH (en direct "+(slowM?"~4 min":"~2 min")+")")}</button>
          </div>
        );
      })()}

      {mtab==="pl"&&(<> {/* CLASSEMENT */}
      <div className="rounded-2xl overflow-hidden mb-3 bg-white/5 border border-white/10">
        <div className="px-4 py-2 text-[10px] font-black text-white/60 tracking-widest flex bg-black/25">
          <span className="w-5 text-center">#</span><span className="flex-1"> CLASSEMENT {lgName.toUpperCase()}</span><span className="w-7 text-center">J</span><span className="w-9 text-center">DIFF</span><span className="w-8 text-center">PTS</span>
        </div>
        {rows.map((r,i)=>{const me=r.id==="boss";return (
          <div key={r.id} className="flex items-center px-4 py-1.5 text-[12px]" style={{background:me?"linear-gradient(90deg,rgba(251,191,36,.22),transparent)":"transparent",borderTop:"1px solid rgba(255,255,255,.06)"}}>
            <span className={"w-5 text-center font-black "+(i<4?"text-emerald-400":i===4?"text-amber-400":i>=17?"text-red-400":"text-white/60")}>{i+1}</span>
            <span className="flex items-center gap-1.5 flex-1 min-w-0"><span>{me?"★":<Bdg id={r.id} size={16}/>}</span><span className={"truncate font-bold "+(me?"text-amber-300":"text-white/90")}>{me?"FC GAB":clubOf(r.id).club}</span></span>
            <span className="w-7 text-center text-white/80 font-bold">{r.e.p}</span>
            <span className={"w-9 text-center font-black "+(r.gd>0?"text-emerald-400":r.gd<0?"text-red-400":"text-white/80")}>{r.gd>0?"+":""}{r.gd}</span>
            <span className="w-8 text-center font-black text-white">{r.e.pts}</span>
          </div>
        );})}
      </div>

      {/* RÉSULTATS JOURNÉE */}
      {career.lastMd&&(
        <div className="rounded-2xl p-3 mb-3 bg-white/5 border border-white/10">
          <div className="text-[10px] font-black text-white/60 tracking-widest mb-2">RÉSULTATS — JOURNÉE {career.lastMd.day}</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {career.lastMd.results.map((r,i)=>{const bossInv=r.h==="boss"||r.a==="boss";return (
              <div key={i} className="flex items-center justify-between gap-1 px-2 py-1 rounded-lg text-[10px] font-bold" style={{background:bossInv?"rgba(251,191,36,.18)":"rgba(0,0,0,.25)",color:"#fff"}}>
                <span className="truncate">{<Bdg id={r.h} size={16}/>} {nameOf(r.h)}</span>
                <span className="font-black">{r.gh}-{r.ga}</span>
                <span className="truncate text-right">{nameOf(r.a)} <Bdg id={r.a} size={16}/></span>
              </div>
            );})}
          </div>
        </div>
      )}

      {/* COUPES + CALENDRIER */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        {career.cups.ucl&&(()=>{const u6=career.cups.ucl;const txt=u6.won?" "+ENAME[u6.comp][1]+" GAGNÉE !":u6.alive?(u6.stage==="league"?(ENAME[u6.comp][0]+" · ligue · J"+Math.min(u6.md+1,8)+"/8"):ENAME[u6.comp][0]+" · en lice · "+UCL_ROUNDS[u6.round]):"Éliminé"+(u6.champion?" ·  "+nameOf(u6.champion):"");return (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-black" style={{background:u6.won?EGRAD[u6.comp]:u6.alive?"rgba(99,102,241,.2)":"rgba(239,68,68,.15)",color:"#fff",border:"1px solid rgba(255,255,255,.15)"}}>{txt}</span>
        );})()}
        {["car","fa"].map(k=>{const cup=career.cups[k];const txt=cup.won?(" "+cupN(k).toUpperCase()+" GAGNÉE !"):cup.alive?(cupN(k)+" · en lice · "+(k==="car"?CAR_ROUNDS[cup.round]:faRound(cup))):("Éliminé · "+cupN(k));return (
          <span key={k} className="px-2.5 py-1 rounded-full text-[10px] font-black" style={{background:cup.won?"linear-gradient(90deg,#b45309,#fbbf24)":cup.alive?"rgba(52,211,153,.15)":"rgba(239,68,68,.15)",color:"#fff",border:"1px solid rgba(255,255,255,.15)"}}>{txt}</span>
        );})}
      </div>
      {up.length>0&&(
        <div className="rounded-2xl p-3 mb-3 bg-white/5 border border-white/10">
          <div className="text-[10px] font-black text-white/60 tracking-widest mb-2"> MATCHS À VENIR</div>
          <div className="flex flex-wrap gap-1.5">
            {up.map((t,i)=>(<span key={i} className="px-2.5 py-1 rounded-full text-[10px] font-bold" style={{background:"rgba(0,0,0,.25)",color:"rgba(255,255,255,.85)"}}>{t}</span>))}
          </div>
        </div>
      )}
      </>)}
      {(mtab==="car"||mtab==="fa")&&(()=>{
        const k=mtab;const cup=career.cups[k];const RN=k==="car"?CAR_ROUNDS:null;const RNi=i=>(k==="car"?CAR_ROUNDS[i]:faRound(cup));const mLab=n=>(n<=1?"finale":n===2?"demi-finales":n===4?"quarts de finale":n+"es de finale");const nmCup=(nm&&nm.m.comp===k)?nm:null;const knCup=bossDrawOpp(cup);const hist=(career.log||[]).filter(l=>l.label.indexOf(cupN(k))>=0).slice().reverse();
        return (
          <div>
            <div className="rounded-2xl p-5 mb-3 text-center" style={{background:cup.won?"linear-gradient(135deg,#78350f,#b45309 60%,#fbbf24)":cup.alive?"linear-gradient(135deg,#065f46,#059669)":"linear-gradient(135deg,#334155,#64748b)",boxShadow:"0 10px 26px rgba(0,0,0,.45)"}}>
              <div className="text-4xl mb-1">{cup.won?"★":cup.alive?"◆":"—"}</div>
              <div className="text-lg font-black text-white">{cupN(k).toUpperCase()}</div>
              <div className="text-[12px] font-bold text-white/90 mt-1">{cup.won?"COUPE GAGNÉE ! ":cup.alive?(knCup?("En lice · "+RNi(cup.round)+" · vs "+badgeOf(knCup)+" "+nameOf(knCup)):("En lice · "+RNi(cup.round)+" · adversaire au tirage")):("Éliminé"+(hist.length?" · "+hist[0].label:""))}</div>
              {!cup.won&&cup.champion&&(<div className="text-[12px] font-black text-amber-300 mt-1"> Vainqueur : {badgeOf(cup.champion)} {cup.champion==="boss"?"FC GAB ":nameOf(cup.champion)}</div>)}
              {nmCup&&<div className="text-[10px] font-bold text-white/60 mt-1">Prochain tour à jouer après les journées de championnat — va dans l'onglet  PL pour continuer ta saison, le match de coupe arrive automatiquement à son tour.</div>}
            </div>
            {cup.alive&&cup.nextDraw&&(
              <div className="rounded-2xl p-3 mb-3" style={{background:"linear-gradient(160deg,rgba(30,27,75,.9),rgba(49,21,21,.85))",border:"1px solid rgba(251,191,36,.45)",boxShadow:"0 0 24px rgba(251,191,36,.15)"}}>
                <div className="text-[10px] font-black text-amber-300 tracking-widest mb-2"> TIRAGE DU PROCHAIN TOUR — {RNi(cup.round).toUpperCase()}</div>
                <div className="grid gap-1">
                  {cup.nextDraw.pairs.map((p,i)=>{const bossP=p[0]==="boss"||p[1]==="boss";const A=p[0],B=p[1];return (
                    <div key={i} className="flex items-center gap-1.5 px-2 py-1 rounded-lg text-[10px] font-bold" style={{background:bossP?"rgba(251,191,36,.18)":"rgba(0,0,0,.28)",border:bossP?"1px solid rgba(251,191,36,.55)":"1px solid rgba(255,255,255,.07)"}}>
                      <span className="w-4 text-center"><Bdg id={A} size={14}/></span>
                      <span className={"flex-1 truncate "+(bossP?"text-amber-200":"text-white/85")}>{A==="boss"?"FC GAB  (TOI)":nameOf(A)}</span>
                      <span className="font-black text-white/60 text-[8px]">VS</span>
                      <span className={"flex-1 truncate text-right "+(bossP?"text-amber-200":"text-white/85")}>{B==="boss"?"FC GAB  (TOI)":(p.length<2?"EXEMPTÉ ":nameOf(B))}</span>
                      <span className="w-4 text-center">{p.length<2?"—":<Bdg id={B} size={14}/>}</span>
                    </div>
                  );})}
                </div>
              </div>
            )}
            {(cup.history||[]).map((rd,ri)=>(
              <div key={ri} className="rounded-2xl p-3 mb-2 bg-white/5 border border-white/10">
                <div className="text-[10px] font-black text-white/60 tracking-widest mb-2"> {k==="car"?RN[ri]:mLab(rd.length)} — {rd.length} match{rd.length>1?"s":""} · {ri===(k==="car"?3:5)?("VAINQUEUR : "+badgeOf(rd[0].w)+" "+(rd[0].w==="boss"?"FC GAB ":nameOf(rd[0].w))):("qualifiés en "+(k==="car"?(RN[ri+1]||"finale"):mLab(rd.length/2)))}</div>
                <div className="grid gap-1">
                  {rd.slice().sort((a,b)=>(a.h==="boss"||a.a==="boss"?-1:1)-(b.h==="boss"||b.a==="boss"?-1:1)).map((m,mi)=>{const bossInv=m.h==="boss"||m.a==="boss";return (
                    <div key={mi} className="flex items-center gap-1.5 px-2 py-1 rounded-lg text-[10px] font-bold" style={{background:bossInv?"rgba(251,191,36,.12)":"rgba(0,0,0,.25)"}}>
                      <span className="w-5 text-center"><Bdg id={m.h} size={16}/></span>
                      <span className={"flex-1 truncate "+(m.w===m.h?"text-white":"text-white/45")}>{m.h==="boss"?"FC GAB ":nameOf(m.h)}</span>
                      <span className="font-black text-white/90">{m.gh}-{m.ga}</span>
                      <span className={"flex-1 truncate text-right "+(m.w===m.a?"text-white":"text-white/45")}>{m.a==="boss"?"FC GAB ":nameOf(m.a)}</span>
                      <span className="w-5 text-center"><Bdg id={m.a} size={16}/></span>
                      <span className="text-[9px] font-black text-emerald-300 w-3">✓</span>
                    </div>
                  );})}
                </div>
              </div>
            ))}
            {hist.length>0&&(
              <div className="rounded-2xl p-3 bg-white/5 border border-white/10">
                <div className="text-[10px] font-black text-white/60 tracking-widest mb-2"> TES MATCHS DE COUPE</div>
                <div className="flex flex-wrap gap-2">
                  {hist.map((l,i)=>{const w=l.r==="W"||(l.r==="D"&&l.pens==="W");return (
                    <span key={i} className="px-2.5 py-1 rounded-full text-[10px] font-bold" style={{background:w?"rgba(16,185,129,.25)":l.r==="D"?"rgba(148,163,184,.25)":"rgba(239,68,68,.25)",color:"#fff"}}>
                      {w?"✓":l.r==="D"?"—":"✕"} {l.label} {badgeOf(l.opp)} {l.gm}-{l.go}{l.pens?"(tab)":""}
                    </span>
                  );})}
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {mtab==="ucl"&&career.cups.ucl&&(()=>{
        const u=career.cups.ucl;
        const hist=(career.log||[]).filter(l=>l.label&&l.label.indexOf(ENAME[u.comp][1])>=0).slice().reverse();
        const nmU=(nm&&nm.m.comp==="ucl")?nm:null;
        return (
          <div>
            <div className="rounded-2xl p-5 mb-3 text-center" style={{background:(u.won||u.alive)?EGRAD[u.comp]:"linear-gradient(135deg,#334155,#64748b)",boxShadow:"0 10px 26px rgba(0,0,0,.45)"}}>
              <div className="text-4xl mb-1">{u.won?"★":u.alive?"◆":"—"}</div>
              <div className="text-lg font-black text-white">{ENAME[u.comp][1]}</div>
              <div className="text-[12px] font-bold text-white/90 mt-1">{u.won?"EUROPEAN CHAMPIONS ! ":(u.stage==="league"?("Phase de ligue · Journée "+Math.min(u.md+1,8)+"/8"):(u.alive?("En lice · "+UCL_ROUNDS[u.round]):("Éliminé"+(u.champion?(" ·  Vainqueur : "+badgeOf(u.champion)+" "+(u.champion==="boss"?"FC GAB ":nameOf(u.champion))):""))))}</div>
              {u.won&&<div className="text-[12px] font-black text-amber-300 mt-1">La Coupe aux grandes oreilles est à toi ! </div>}
              {u.stage==="league"&&<div className="text-[10px] font-bold text-white/60 mt-1">36 équipes · 8 matchs · Top 8 = 8es directs · 9-24 = barrages · victoire 5000, nul 1500, défaite 500 · phase finale +10000</div>}
              {nmU&&<div className="text-[10px] font-bold text-white/60 mt-1">Prochain match d'Europe à jouer ici quand c'est son tour — continue ta saison dans l'onglet  PL, il arrive automatiquement.</div>}
            </div>
            {/* CLASSEMENT PHASE DE LIGUE (36 équipes) */}
            <div className="rounded-2xl overflow-hidden mb-3 bg-white/5 border border-white/10">
              <div className="px-4 py-2 text-[10px] font-black text-white/60 tracking-widest flex bg-black/25">
                <span className="w-5 text-center">#</span><span className="flex-1"> PHASE DE LIGUE — 36 ÉQUIPES</span><span className="w-7 text-center">J</span><span className="w-9 text-center">DIFF</span><span className="w-8 text-center">PTS</span>
              </div>
              <div className="max-h-[46vh] overflow-y-auto">
                {sortTable(u.table).map((r2,i)=>{const boss=r2.id==="boss";return (
                  <div key={r2.id} className="flex items-center px-4 py-1 text-[11px]" style={{background:boss?"linear-gradient(90deg,rgba(251,191,36,.22),transparent)":"transparent",borderTop:"1px solid rgba(255,255,255,.06)"}}>
                    <span className={"w-5 text-center font-black "+(i<8?"text-emerald-400":i<24?"text-indigo-300":"text-red-400/80")}>{i+1}</span>
                    <span className="flex items-center gap-1.5 flex-1 min-w-0"><span>{boss?"★":<Bdg id={r2.id} size={14}/>}</span><span className={"truncate font-bold "+(boss?"text-amber-300":"text-white/90")}>{boss?"FC GAB":nameOf(r2.id)}</span></span>
                    <span className="w-7 text-center text-white/80 font-bold">{r2.e.p}</span>
                    <span className={"w-9 text-center font-black "+(r2.gd>0?"text-emerald-400":r2.gd<0?"text-red-400":"text-white/80")}>{r2.gd>0?"+":""}{r2.gd}</span>
                    <span className="w-8 text-center font-black text-white">{r2.e.pts}</span>
                  </div>
                );})}
              </div>
              <div className="px-4 py-1.5 flex flex-wrap gap-2 text-[9px] font-black bg-black/25">
                <span className="text-emerald-400">1-8 : 8es directs</span><span className="text-indigo-300">9-24 : barrages</span><span className="text-red-400/80">25-36 : éliminés</span>
              </div>
            </div>
            {/* AFFICHES DE LA JOURNÉE À VENIR */}
            {u.stage==="league"&&(()=>{const fxs=uclFix(u,u.md);if(!fxs.length)return null;const bf=u.bossFix[u.md];return (
              <div className="rounded-2xl p-3 mb-3 bg-white/5 border border-white/10">
                <div className="text-[10px] font-black text-amber-300 tracking-widest mb-2"> JOURNÉE {u.md+1} — LES 18 AFFICHES</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                  <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg text-[10px] font-black" style={{background:"linear-gradient(90deg,rgba(251,191,36,.25),rgba(0,0,0,.25))",color:"#fff"}}><span className="truncate flex-1 text-right">FC GAB</span><span className="opacity-60">{bf.home?"vs":"@"}</span><span className="truncate flex-1">{nameOf(bf.opp)}</span></div>
                  {fxs.map((pr,mi)=>(
                    <div key={mi} className="flex items-center gap-1.5 px-2 py-1 rounded-lg text-[10px] font-bold" style={{background:"rgba(0,0,0,.25)",color:"#fff"}}>
                      <span className="truncate flex-1 text-right">{nameOf(pr[0])}</span><span className="opacity-50">vs</span><span className="truncate flex-1">{nameOf(pr[1])}</span>
                    </div>))}
                </div>
              </div>
            );})()}
            {/* RÉSULTATS DES AUTRES POULES */}
            {(u.gHistory||[]).slice(-1).map((gh,i)=>(
              <div key={i} className="rounded-2xl p-3 mb-3 bg-white/5 border border-white/10">
                <div className="text-[10px] font-black text-white/60 tracking-widest mb-2"> JOURNÉE {gh.md} — RÉSULTATS</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                  {gh.res.map((m,mi)=>(
                    <div key={mi} className="flex items-center gap-1.5 px-2 py-1 rounded-lg text-[10px] font-bold" style={{background:"rgba(0,0,0,.25)",color:"#fff"}}>
                      <span className="truncate flex-1 text-right">{nameOf(m.h)} <Bdg id={m.h} size={14}/></span>
                      <span className="font-black">{m.gh}-{m.ga}</span>
                      <span className="truncate flex-1"><Bdg id={m.a} size={14}/> {nameOf(m.a)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {/* TIRAGE KO */}
            {u.stage==="ko"&&u.alive&&u.nextDraw&&(
              <div className="rounded-2xl p-3 mb-3" style={{background:"linear-gradient(160deg,rgba(30,27,75,.95),rgba(76,29,149,.85))",border:"1px solid rgba(147,197,253,.4)",boxShadow:"0 0 24px rgba(124,58,237,.25)"}}>
                <div className="text-[10px] font-black text-indigo-300 tracking-widest mb-2"> TIRAGE — {UCL_ROUNDS[u.round].toUpperCase()}</div>
                <div className="grid gap-1">
                  {u.nextDraw.pairs.map((p,i)=>{const bossP=p[0]==="boss"||p[1]==="boss";const A=p[0],B=p[1];return (
                    <div key={i} className="flex items-center gap-1.5 px-2 py-1 rounded-lg text-[10px] font-bold" style={{background:bossP?"rgba(251,191,36,.18)":"rgba(0,0,0,.28)",border:bossP?"1px solid rgba(251,191,36,.55)":"1px solid rgba(255,255,255,.07)"}}>
                      <span className="w-4 text-center"><Bdg id={A} size={14}/></span>
                      <span className={"flex-1 truncate "+(bossP?"text-amber-200":"text-white/85")}>{A==="boss"?"FC GAB  (TOI)":nameOf(A)}</span>
                      <span className="font-black text-white/60 text-[8px]">VS</span>
                      <span className={"flex-1 truncate text-right "+(bossP?"text-amber-200":"text-white/85")}>{B==="boss"?"FC GAB  (TOI)":(p.length<2?"EXEMPTÉ ":nameOf(B))}</span>
                      <span className="w-4 text-center">{p.length<2?"—":<Bdg id={B} size={14}/>}</span>
                    </div>
                  );})}
                </div>
              </div>
            )}
            {/* HISTORIQUE KO */}
            {(u.history||[]).map((rd,ri)=>(
              <div key={ri} className="rounded-2xl p-3 mb-2 bg-white/5 border border-white/10">
                <div className="text-[10px] font-black text-white/60 tracking-widest mb-2"> {UCL_ROUNDS[ri]} — {rd.length} match{rd.length>1?"s":""} · {ri===4?("VAINQUEUR : "+badgeOf(rd[0].w)+" "+(rd[0].w==="boss"?"FC GAB ":nameOf(rd[0].w))):("qualifiés en "+UCL_ROUNDS[ri+1])}</div>
                <div className="grid gap-1">
                  {rd.slice().sort((a,b)=>((a.h==="boss"||a.a==="boss")?-1:1)-((b.h==="boss"||b.a==="boss")?-1:1)).map((m,mi)=>{const bossInv=m.h==="boss"||m.a==="boss";return (
                    <div key={mi} className="flex items-center gap-1.5 px-2 py-1 rounded-lg text-[10px] font-bold" style={{background:bossInv?"rgba(251,191,36,.12)":"rgba(0,0,0,.25)"}}>
                      <span className="w-5 text-center"><Bdg id={m.h} size={16}/></span>
                      <span className={"flex-1 truncate "+(m.w===m.h?"text-white":"text-white/45")}>{m.h==="boss"?"FC GAB ":nameOf(m.h)}</span>
                      <span className="font-black text-white/90">{m.gh}-{m.ga}</span>
                      <span className={"flex-1 truncate text-right "+(m.w===m.a?"text-white":"text-white/45")}>{m.a==="boss"?"FC GAB ":nameOf(m.a)}</span>
                      <span className="w-5 text-center"><Bdg id={m.a} size={16}/></span>
                    </div>
                  );})}
                </div>
              </div>
            ))}
            {/* TES MATCHS LDC */}
            {hist.length>0&&(
              <div className="rounded-2xl p-3 bg-white/5 border border-white/10">
                <div className="text-[10px] font-black text-white/60 tracking-widest mb-2"> TES MATCHS DE {ENAME[u.comp][1]}</div>
                <div className="flex flex-wrap gap-2">
                  {hist.map((l,i)=>{const w=l.r==="W"||(l.r==="D"&&l.pens==="W");return (
                    <span key={i} className="px-2.5 py-1 rounded-full text-[10px] font-bold" style={{background:w?"rgba(16,185,129,.25)":l.r==="D"?"rgba(148,163,184,.25)":"rgba(239,68,68,.25)",color:"#fff"}}>
                      {w?"✓":l.r==="D"?"—":"✕"} {l.label} {badgeOf(l.opp)} {l.gm}-{l.go}{l.pens?"(tab)":""}
                    </span>
                  );})}
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* PALMARÈS / MUSÉE */}
      {mtab==="leg"&&(()=>{const s=(eco.legacy&&eco.legacy.cup)||[];const nT=s.filter(x=>x.pos===1).length+s.filter(x=>x.car).length+s.filter(x=>x.fa).length+s.filter(x=>x.eu).length;return (
        <div className="rounded-2xl p-4 bg-white/5 border border-white/10">
          <div className="flex items-center gap-3 mb-2">
            <div className="text-lg font-black text-white flex-1"> PALMARÈS — MUSÉE DES TROPHÉES</div>
            <button onClick={()=>setBdDemo(true)} className="px-3 py-1 rounded-full text-[10px] font-black bg-amber-400/15 text-amber-300 border border-amber-300/40 transition-transform active:scale-95"> Exemple de cérémonie</button>
          </div>
          {s.length===0?<div className="text-[12px] font-bold text-white/60 text-center py-6">Musée vide... Termine une saison pour inscrire ta première ligne !</div>:(
            <div>
              <div className="text-[11px] font-black text-amber-300 mb-2">TOTAL : {nT} TROPHÉE{nT>1?"S":""} · {s.length} SAISON{s.length>1?"S":""} TERMINÉE{s.length>1?"S":""} · TITRES : {s.filter(x=>x.pos===1).length} · BALLONS D'OR : {s.filter(x=>x.bd&&x.bd.indexOf("FC GAB")>=0).length}</div>
              {s.slice().reverse().map(x=>(<div key={x.y} className="flex justify-between items-center px-3 py-1.5 rounded-xl mb-1.5 bg-black/30">
                <span className="text-[11px] font-black text-white/70">SAISON {x.y}</span>
                <span className="text-[11px] font-black text-right" style={{color:x.pos===1?"#fbbf24":"#fff"}}>{x.pos===1?("CHAMPION "+(x.lg||"PL")):((x.lg||"PL")+" "+x.pos+"e")}{x.car?(" ·  "+cupName(x.lg||"PL","car")):""}{x.fa?(" ·  "+cupName(x.lg||"PL","fa")):""}{x.eu?(" ·  "+ENAME[x.eu][1]):""}{x.bd?(" ·  "+x.bd):""}</span>
              </div>))}
            </div>
          )}
          {(career.log||[]).length>0&&(()=>{const L=career.log;let cs=0;for(let i=L.length-1;i>=0;i--){if(L[i].r==="W"||(L[i].r==="D"&&L[i].pens==="W"))cs++;else break;}let bs=0,cur=0,bw=null;L.forEach(l=>{const w=l.r==="W"||(l.r==="D"&&l.pens==="W");cur=w?cur+1:0;if(cur>bs)bs=cur;const d=l.gm-l.go;if(!bw||d>(bw.gm-bw.go))bw=l;});const g=eco.sc||{};const top=Object.keys(g).sort((a,b)=>g[b]-g[a]).slice(0,5);const A=eco.as||{};const at=Object.keys(A).sort((x,y)=>A[y]-A[x]).slice(0,3);const CS=eco.cs||{};const ct=Object.keys(CS).sort((x,y)=>CS[y]-CS[x]).slice(0,3);return (
            <div className="mt-3">
              <div className="text-[10px] font-black text-white/60 tracking-widest mb-1"> STATS & RECORDS</div>
              <div className="text-[11px] font-bold text-white/80 mb-1"> Série en cours : {cs} victoire{cs>1?"s":""} · Meilleure série : {bs} · Plus grosse victoire : {bw&&bw.gm-bw.go>0?bw.gm+"-"+bw.go+"vs "+nameOf(bw.opp):"—"}</div>
              {[["BUTS",top,g],["PASSES D.",at,A],["CLEAN SHEETS",ct,CS]].map((S,si)=>S[1].length>0&&<div key={si} className="mt-1"><div className="text-[10px] font-black text-white/50 tracking-widest mb-1">{S[0]}</div>{S[1].map((n,i)=>(<div key={n} className="flex justify-between px-3 py-1 rounded-lg mb-1 bg-black/25"><span className="text-[11px] font-bold text-white/80">{i+1}. {n}</span><span className="text-[11px] font-black text-amber-300">{S[2][n]}</span></div>))}</div>)}
            </div>
          );})()}
        </div>
      );})()}

      {/* DERNIERS MATCHS */}
      {mtab==="pl"&&(career.log||[]).filter(l=>l.label.indexOf(lgName)>=0).length>0&&(
        <div className="rounded-2xl p-3 bg-white/5 border border-white/10">
          <div className="text-[10px] font-black text-white/60 tracking-widest mb-2"> TES DERNIERS MATCHS</div>
          <div className="flex flex-wrap gap-2">
            {career.log.slice(-8).reverse().filter(l=>l.label.indexOf(lgName)>=0).map((l,i)=>{const w=l.r==="W"||(l.r==="D"&&l.pens==="W");return (
              <span key={i} className="px-2.5 py-1 rounded-full text-[10px] font-bold" style={{background:w?"rgba(16,185,129,.25)":l.r==="D"?"rgba(148,163,184,.25)":"rgba(239,68,68,.25)",color:"#fff"}}>
                {w?"✓":l.r==="D"?"—":"✕"} {l.label} {badgeOf(l.opp)} {l.gm}-{l.go}{l.pens?"(tab)":""}
              </span>
            );})}
          </div>
        </div>
      )}

      {draw&&<DrawModal pool={draw} onDone={(opp)=>launch(opp,R()<0.5,cupN(nm.m.comp)+" · "+(nm.m.comp==="car"?CAR_ROUNDS[career.cups[nm.m.comp].round]:faRound(career.cups[nm.m.comp])))}/>}
      {showDraw&&!live&&career.cups[showDraw.key]&&career.cups[showDraw.key].nextDraw&&(
        <CupDrawShow cupKey={showDraw.key} cup={career.cups[showDraw.key]} name={cupN(showDraw.key).toUpperCase()} roundName={showDraw.key==="car"?CAR_ROUNDS[career.cups[showDraw.key].round]:showDraw.key==="ucl"?UCL_ROUNDS[career.cups[showDraw.key].round]:faRound(career.cups[showDraw.key])} onClose={()=>setShowDraw(null)}/>
      )}
      {legend&&<LegendModal name={legend} apps={(eco.app||{})[legend]||0} onClose={()=>setLegend(null)}/>}
      {pick&&<LeaguePicker title={pick.mode==="start"?"OÙ COMMENCES-TU ?":"DESTINATION DE LA NOUVELLE SAISON"} onClose={pick.mode==="next"?()=>setPick(null):null} onPick={applyPick}/>}
      {stadOpen&&<StadiumModal eco={eco} setEco={setEco} onClose={()=>setStadOpen(false)}/>}
      {live&&<LiveMatch oppId={live.oppId} label={live.label} isCup={live.isCup} home={live.home!==false} arena={STADIUMS[eco.stadium||0]} fac={{pitch:(eco.ext&&eco.ext.pitch)||0}} onEnd={endMatch} onGoal={(sc,as)=>setEco(e=>{const g={...(e.sc||{})};g[sc]=(g[sc]||0)+1;const a={...(e.as||{})};if(as&&as!==sc)a[as]=(a[as]||0)+1;if(e.career){const c3={...e.career};const ssc={...(c3.ssc||{})};ssc[sc]=(ssc[sc]||0)+1;c3.ssc=ssc;if(as&&as!==sc){const ssa={...(c3.ssa||{})};ssa[as]=(ssa[as]||0)+1;c3.ssa=ssa;}return {...e,sc:g,as:a,career:c3};}return {...e,sc:g,as:a};})} onInj={(n,d)=>{const med=(eco.ext&&eco.ext.med)||0;const d2=Math.max(1,d-med);setEco(e=>({...e,out:{...(e.out||{}),[n]:d2}}))}}/>}
    </div>
  );
}