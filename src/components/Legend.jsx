// components/Legend — cérémonie d'intronisation d'une Légende Dorée du FC GAB (50 buts en carrière)
import { useEffect, useMemo } from "react";
import { braaam, impact, sfxRarity, tone } from "../audio/audio.js";
import { CLUBS } from "../data/clubs.js";
import { parseSquad, natOf } from "../data/players.js";
import { PlayerFace } from "./Faces.jsx";

export function LegendModal({ name, apps, onClose }){
  const byName = useMemo(()=>{ const m=new Map(); CLUBS.forEach(c=>{ if(c.lg==="CH"||c.lg==="LO")return; parseSquad(c).forEach(p=>{ if(!m.has(p.name)) m.set(p.name, {pos:p.pos, lg:c.lg}); }); }); return m; },[]);
  const p = byName.get(name) || {};
  useEffect(()=>{ try{ sfxRarity("icon"); braaam(0,.25); impact(0,.15); setTimeout(()=>{ tone(523,0,.6,"sawtooth",.14); tone(659,.15,.6,"sine",.12); tone(784,.3,.9,"triangle",.1); tone(1046,.45,1,"sine",.08); },800); }catch(e){} },[]);
  return (
    <div className="fixed inset-0 z-[75] flex items-center justify-center p-3 overflow-y-auto" style={{background:"radial-gradient(circle at 50% 28%,rgba(251,191,36,.15),rgba(2,6,23,.97) 62%)",backdropFilter:"blur(4px)"}}>
      <style>{`@keyframes lgRays{0%{transform:rotate(0)}100%{transform:rotate(360deg)}}
@keyframes lgPop{0%{transform:scale(.2) rotate(-8deg);opacity:0}60%{transform:scale(1.12) rotate(2deg)}100%{transform:scale(1) rotate(0);opacity:1}}
@keyframes lgConf{0%{transform:translateY(-16px) rotate(0);opacity:1}100%{transform:translateY(110px) rotate(240deg);opacity:0}}
@keyframes lgGlow{0%,100%{box-shadow:0 0 40px rgba(251,191,36,.5)}50%{box-shadow:0 0 70px rgba(251,191,36,.95)}}`}</style>
      <div className="relative w-full max-w-md rounded-3xl p-6 text-center my-auto" style={{background:"linear-gradient(180deg,#1c1206,#2f1d08 45%,#1c1206)",border:"2px solid rgba(251,191,36,.7)",boxShadow:"0 0 70px rgba(251,191,36,.3)"}}>
        {[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15].map(i=>(<span key={i} className="absolute select-none" style={{left:((i*6.4)+2)+"%",top:"-6px",fontSize:(11+(i%3)*5)+"px",color:"#fde68a",textShadow:"0 0 8px rgba(251,191,36,.8)",animation:"lgConf "+(1.6+(i%4)*0.5)+"s linear "+(i*0.16)+"s infinite"}}>{["★","✦","✧","◆"][i%4]}</span>))}
        <div className="absolute -inset-16 opacity-25 pointer-events-none" style={{background:"conic-gradient(from 0deg,#fbbf24 0deg,transparent 10deg,#fbbf24 20deg,transparent 30deg,#fbbf24 40deg,transparent 50deg,#fbbf24 60deg,transparent 70deg,#fbbf24 80deg,transparent 90deg,#fbbf24 100deg,transparent 110deg,#fbbf24 120deg,transparent 130deg,#fbbf24 140deg,transparent 150deg,#fbbf24 160deg,transparent 170deg,#fbbf24 180deg,transparent 190deg,#fbbf24 200deg,transparent 210deg,#fbbf24 220deg,transparent 230deg,#fbbf24 240deg,transparent 250deg,#fbbf24 260deg,transparent 270deg,#fbbf24 280deg,transparent 290deg,#fbbf24 300deg,transparent 310deg,#fbbf24 320deg,transparent 330deg,#fbbf24 340deg,transparent 350deg)",animation:"lgRays 16s linear infinite"}}/>
        <div className="relative">
          <div className="text-[10px] font-black tracking-[.45em] text-amber-200/70 mb-3">CÉRÉMONIE D'INTRONISATION</div>
          <div className="inline-block rounded-3xl p-3" style={{background:"linear-gradient(160deg,#fbbf24,#b45309)",animation:"lgGlow 1.8s ease-in-out infinite"}}>
            <div style={{animation:"lgPop .8s cubic-bezier(.2,.9,.3,1.3) both"}}>
              <PlayerFace name={name} nat={natOf(name, p.lg || "PL")} colors={["#f0b429","#b45309"]} pattern="solid" pos={p.pos} size={140}/>
            </div>
          </div>
          <div className="text-2xl font-black text-white mt-3" style={{animation:"lgPop .8s cubic-bezier(.2,.9,.3,1.3) .15s both",textShadow:"0 2px 10px rgba(0,0,0,.6)"}}>{name}</div>
          <div className="text-lg font-black mt-0.5" style={{color:"#fbbf24",textShadow:"0 0 16px rgba(251,191,36,.5)"}}>{apps} TITULARISATIONS EN CARRIÈRE</div>
          <div className="text-[11px] font-bold italic text-amber-100/85 mt-3 px-2" style={{lineHeight:1.7}}>« {name} rejoint ce soir le panthéon du FC GAB. Pilier indéfectible de l'équipe première, son buste entre dans la galerie des Légendes Dorées, et son nom résonnera à jamais à la GAB Arena. »</div>
          <div className="mt-2 text-[11px] font-black tracking-[.3em]" style={{color:"#fde68a"}}>LÉGENDE DORÉE DU CLUB</div>
          <button onClick={onClose} className="mt-5 px-7 py-2.5 rounded-full font-black text-sm" style={{background:"linear-gradient(90deg,#fde68a,#fbbf24)",color:"#78350f",boxShadow:"0 4px 20px rgba(251,191,36,.5)"}}>CONTINUER</button>
        </div>
      </div>
    </div>
  );
}
