// components/Wheel — roue de la fortune : prime quand un club OU un championnat est complété à 100 %
import { useRef, useState } from "react";
import { R } from "../lib/rng.js";
import { sfxReveal, sfxRarity, tone } from "../audio/audio.js";
import { Bdg } from "./Faces.jsx";

const CLUB_VALS = [500, 1000, 0, 5000, 10000, 20000];
const LG_VALS = CLUB_VALS.map(v => v===0 ? 0 : v+5000);
const SEGBG = ["#d97706","#f59e0b","#475569","#059669","#2563eb","#b45309"];
const SEG = 360/6;

export function PrizeWheel({ item, onDone }){
  const isLg = item.t==="lg";
  const vals = isLg ? LG_VALS : CLUB_VALS;
  const segs = vals.map((v,i)=>({v:v, bg:SEGBG[i]}));
  const name = isLg ? item.l.name : item.c.club;
  const [rot,setRot]=useState(0);
  const [spinning,setSpinning]=useState(false);
  const [result,setResult]=useState(null);
  const tickRef=useRef(null);
  const finRef=useRef(false);
  const targetRef=useRef(0);

  function finish(){
    if(finRef.current)return;
    finRef.current=true;
    try{ clearInterval(tickRef.current); }catch(e){}
    setSpinning(false);
    const v=targetRef.current;
    setResult(v);
    try{
      if(v===0){ tone(200,0,.5,"sawtooth",.12,70); }
      else if(v>=5000){ sfxReveal("gold"); if(v>=10000) sfxRarity("icon"); }
      else { sfxReveal("silver"); }
    }catch(e){}
  }
  function launch(){
    if(spinning)return;
    finRef.current=false;
    setSpinning(true);
    setResult(null);
    const idx=Math.floor(R()*segs.length);
    const jit=8+R()*(SEG-16);
    targetRef.current=segs[idx].v;
    setRot(1800+(360-(idx*SEG+jit)));
    try{ clearInterval(tickRef.current); }catch(e){}
    tickRef.current=setInterval(()=>{ try{ tone(900+R()*500,0,.03,"square",.04); }catch(e){} },95);
    setTimeout(finish,5100);
  }
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 overflow-y-auto bg-black/[.85]">
      <div className="w-full max-w-sm rounded-2xl p-4 text-center relative my-auto" style={{background:"linear-gradient(180deg,#78350f,#b45309 60%,#1e1b4b)",border:"2px solid rgba(251,191,36,.55)",boxShadow:"0 0 50px rgba(251,191,36,.3)"}}>
        <div className="text-[11px] font-black text-amber-200 tracking-widest"> {isLg?"CHAMPIONNAT":"CLUB"} COMPLÉTÉ À 100 % !</div>
        <div className="flex items-center justify-center gap-2 mt-1">
          {isLg?(<span className="text-2xl" style={{color:"#fbbf24"}}>★</span>):(<Bdg id={item.c.id} size={26}/>)}
          <div className="text-lg font-black text-white">{name.toUpperCase()}</div>
        </div>
        <div className="text-[11px] font-bold text-white/80 mt-1"> Lance la roue pour décrocher ta prime{isLg?"de championnat":"d'album"} !</div>
        {/* ROUE */}
        <div className="relative mx-auto mt-4" style={{width:"min(74vw,250px)",height:"min(74vw,250px)"}}>
          <div className="absolute left-1/2 -translate-x-1/2 -top-2 z-10" style={{fontSize:"22px",lineHeight:1,textShadow:"0 2px 6px rgba(0,0,0,.6)"}}>▼</div>
          <div onTransitionEnd={(e)=>{ if(e.propertyName==="transform") finish(); }}
               className="absolute inset-0 rounded-full"
               style={{transform:"rotate("+rot+"deg)",transition:"transform 4.6s cubic-bezier(.13,.84,.16,1)",background:"conic-gradient("+segs.map((s,i)=>s.bg+" "+(i*SEG)+"deg "+((i+1)*SEG)+"deg").join(",")+")",border:"6px solid #fde68a",boxShadow:"0 0 26px rgba(251,191,36,.5), inset 0 0 20px rgba(0,0,0,.35)"}}>
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100">
              {segs.map((s,i)=>(<line key={i} x1="50" y1="50" x2="50" y2="1" stroke="rgba(0,0,0,.35)" strokeWidth="1" style={{transform:"rotate("+(i*SEG)+"deg)",transformOrigin:"50% 50%"}}/>))}
            </svg>
            {segs.map((s,i)=>{const a=(i*SEG+SEG/2)*Math.PI/180;return (
              <span key={i} className="absolute -translate-x-1/2 -translate-y-1/2 text-[11px] font-black text-white" style={{left:(50+36*Math.sin(a))+"%",top:(50-36*Math.cos(a))+"%",textShadow:"0 1px 4px rgba(0,0,0,.85)"}}>
                {s.v===0?"0":s.v.toLocaleString("fr-FR")}
              </span>
            );})}
          </div>
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center z-10" style={{width:"46px",height:"46px",background:"radial-gradient(circle at 32% 28%,#fff,#fbbf24 55%,#b45309)",border:"3px solid #78350f",boxShadow:"0 3px 10px rgba(0,0,0,.5)"}}>
            <span className="text-[16px]" style={{color:"#78350f"}}>★</span>
          </div>
        </div>
        {!result?(
          <button onClick={launch} disabled={spinning} className="mt-4 w-full py-3 rounded-full font-black text-sm text-white transition-transform active:scale-95" style={spinning?{background:"rgba(0,0,0,.4)",border:"1px solid rgba(255,255,255,.25)",opacity:.85}:{background:"linear-gradient(90deg,#dc2626,#f59e0b)",boxShadow:"0 0 20px rgba(245,158,11,.5)"}}>{spinning?"LA ROUE TOURNE…":"LANCER LA ROUE !"}</button>
        ):(
          <div className="mt-4">
            <div className="text-4xl font-black" style={{color:result===0?"#f87171":"#fbbf24",textShadow:"0 2px 12px rgba(0,0,0,.6)"}}>{result===0?"ZÉRO !":"+"+result.toLocaleString("fr-FR")+"CRÉDITS"}</div>
            <div className="text-[11px] font-bold text-white/80 mt-1">{result===0?("Pas de chance… "+(isLg?"le championnat":"le club")+"reste complété quand même !"):((isLg?"Prime de championnat":"Prime d'album")+"créditée pour "+name+" !")}</div>
            <button onClick={()=>onDone(item,result)} className="mt-3 w-full py-2.5 rounded-full font-black text-sm text-white" style={{background:"linear-gradient(90deg,#dc2626,#f59e0b)",boxShadow:"0 0 18px rgba(245,158,11,.5)"}}>CONTINUER </button>
          </div>
        )}
      </div>
    </div>
  );
}
