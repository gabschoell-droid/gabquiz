// components/Ballon — Cérémonie du Ballon d'Or (octobre) : TOP 30 de la saison dernière révélé un par un.
import { useEffect, useState } from "react";
import { R } from "../lib/rng.js";
import { CLUBS, KIT_OF, clubOf } from "../data/clubs.js";
import { parseSquad } from "../data/players.js";
import { clubStrength } from "../game/engine.js";
import { sfxReveal, crowdApplause, crowdRoar } from "../audio/audio.js";
import { Bdg, PlayerFace } from "./Faces.jsx";

// TOP 30 crédible : l'élite mondiale (note>=83 des 8 meilleurs clubs par championnat) contre les vraies stats FC GAB.
function computeTop30(eco){
  const sc = eco.sc || {}, as = eco.as || {};
  const lastLines = (eco.legacy && eco.legacy.cup) || [];
  const lastPos = lastLines.length ? lastLines[lastLines.length-1].pos : 7;
  const posBonus = lastPos === 1 ? 9 : lastPos <= 3 ? 6 : lastPos <= 6 ? 3 : lastPos <= 12 ? 0 : -3;
  const raws = [];
  Object.keys(sc).filter(n => sc[n] > 0 || (as[n] || 0) > 0).forEach(n => {
    raws.push({ name: n, club: "FC GAB", clubId: "boss", lg: "PL", mine: true,
      raw: 40 + (sc[n] || 0) * 1.9 + (as[n] || 0) * 0.6 + posBonus * 1.8 + R() * 4 });
  });
  ["PL", "SA", "BU", "LL", "L1"].forEach(lg => {
    CLUBS.filter(c => c.lg === lg).sort((a, b) => clubStrength(b) - clubStrength(a)).slice(0, 8).forEach((c, ci) => {
      const pool = parseSquad(c).filter(p => p.pos !== "G" && p.rating >= 83).sort((x, y) => y.rating - x.rating).slice(0, 3);
      const keep = pool.slice().sort(() => R() - 0.5).slice(0, 2); // 2 des 3 meilleurs : ça varie un peu chaque année
      keep.forEach(p => {
        raws.push({ name: p.name, club: c.club, clubId: c.id, lg: lg, mine: false, pos: p.pos,
          raw: p.rating * 1.05 + (8 - ci) * 0.9 + R() * 4 });
      });
    });
  });
  raws.sort((a, b) => b.raw - a.raw);
  let top = raws.slice(0, 30);
  // jamais deux joueurs du même club côte à côte
  for (let i = 0; i < top.length - 1; i++) {
    if (top[i].clubId === top[i + 1].clubId) {
      let j = i + 2;
      while (j < top.length && top[j].clubId === top[i].clubId) j++;
      if (j < top.length) { const t = top[i + 1]; top[i + 1] = top[j]; top[j] = t; }
    }
  }
  // gros écarts de points à l'affichage (style vrai Ballon d'Or : le 1er écrase le 30e)
  top.forEach(e => { e.pts = Math.max(15, Math.round((e.raw - 84) * 72)); });
  return top;
}

function BdCard({ e, rank, big }){
  const club = e.clubId === "boss" ? { colors: ["#dc2626", "#f59e0b"], club: "FC GAB", id: "boss" } : (clubOf(e.clubId) || { colors: ["#334155", "#0f172a"] });
  const colors = KIT_OF[e.clubId] || club.colors;
  return (
    <div className={"relative rounded-3xl overflow-hidden px-5 py-4 " + (big ? "scale-100" : "")} style={{background: big ? "linear-gradient(160deg,#7c2d12,#fbbf24 55%,#fde68a)" : "linear-gradient(160deg,#1e1b4b,#312e81)", border: "2px solid rgba(251,191,36," + (big ? ".9" : ".35") + ")", boxShadow: big ? "0 0 60px rgba(251,191,36,.65)" : "0 10px 30px rgba(0,0,0,.5)", animation: "bdrise .5s cubic-bezier(.2,.9,.3,1.2)"}}>
      <div className="flex items-center gap-4">
        <div className={"shrink-0 text-center " + (big ? "w-20" : "w-14")}>
          <div className="font-black leading-none" style={{fontSize: big ? 52 : 36, background: "linear-gradient(180deg,#fde68a,#f59e0b)", WebkitBackgroundClip: "text", color: "transparent"}}>{rank}</div>
          <div className="text-[9px] font-black tracking-widest text-amber-200/70">{rank === 1 ? "BALLON D'OR" : "RANG"}</div>
        </div>
        <PlayerFace name={e.name} nat={null} colors={colors} pos={e.pos} size={big ? 92 : 56}/>
        <div className="min-w-0 flex-1">
          <div className="truncate" style={{fontSize: big ? 26 : 16, fontWeight: 900, color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,.5)"}}>{e.name}</div>
          <div className="flex items-center gap-1.5 mt-0.5">
            <Bdg id={e.clubId} size={big ? 20 : 14}/>
            <span className="truncate font-black" style={{fontSize: big ? 14 : 10, color: e.mine ? "#fbbf24" : "rgba(255,255,255,.8)"}}>{e.club}{e.mine ? " ★" : ""}</span>
          </div>
          <div className="text-[10px] font-black text-amber-200/80 mt-0.5">{e.pts} pts</div>
        </div>
      </div>
    </div>
  );
}

export function BallonCeremony({ eco, setEco, onClose, demo }){
  const career = eco.career;
  const [top, setTop] = useState(null);
  const [idx, setIdx] = useState(0); // 0 => rang 30 ... 29 => rang 1 (vainqueur)
  const nFin = ((eco.legacy && eco.legacy.cup && eco.legacy.cup.length) || 0);
  const year = 2026 + nFin;

  useEffect(()=>{
    let list;
    if (!demo && career && career.bdTop && career.bdTop.length && career.bdDone) { list = career.bdTop; }
    else {
      list = computeTop30(eco);
      if (!demo) setEco(e => ({...e, career: {...e.career, bd: list[0].name + "(" + list[0].club + ")", bdTop: list, bdDone: true}}));
    }
    setTop(list);
    try { sfxReveal("gold"); } catch(err) {}
  },[]);

  const isWin = top && idx >= top.length - 1;
  useEffect(()=>{
    if(!top || isWin) return undefined;
    try { sfxReveal("gold"); } catch(e) {}
    const delay = idx >= top.length - 2 ? 3200 : idx >= top.length - 3 ? 2800 : idx >= top.length - 10 ? 2000 : 1350;
    const t = setTimeout(()=>setIdx(i => i + 1), delay);
    return ()=>clearTimeout(t);
  },[idx, top, isWin]);
  useEffect(()=>{
    if(isWin){ try { sfxReveal("gold"); crowdRoar(); setTimeout(()=>crowdApplause(), 500); setTimeout(()=>crowdApplause(), 1400); } catch(e) {} }
  },[isWin]);

  if(!top) return <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90"><div className="text-4xl" style={{animation:"bdspin 1s linear infinite",color:"#fbbf24"}}>★</div></div>;

  const cur = top[top.length - 1 - idx];
  const rank = top.length - idx;
  const lastShown = top.slice(top.length - idx, top.length - idx + 5);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 bg-black/85 backdrop-blur-sm" onClick={()=>{ if(!isWin) setIdx(i => Math.min(i + 1, top.length - 1)); }}>
      <style>{`
@keyframes bdrise{0%{transform:translateY(26px) scale(.92);opacity:0}60%{transform:translateY(-4px) scale(1.02);opacity:1}100%{transform:translateY(0) scale(1);opacity:1}}
@keyframes bdspin{0%{transform:rotate(0)}100%{transform:rotate(360deg)}}
@keyframes bdrays{0%{transform:rotate(0)}100%{transform:rotate(360deg)}}
@keyframes bdconf{0%{transform:translateY(-20px) rotate(0);opacity:1}100%{transform:translateY(90px) rotate(260deg);opacity:0}}
@keyframes bdglow{0%,100%{text-shadow:0 0 18px rgba(251,191,36,.9),0 0 44px rgba(251,191,36,.55)}50%{text-shadow:0 0 30px rgba(251,191,36,1),0 0 70px rgba(251,191,36,.8)}}
@keyframes bdwin{0%{transform:scale(.15) rotate(-10deg);opacity:0}55%{transform:scale(1.14) rotate(2deg);opacity:1}100%{transform:scale(1) rotate(0);opacity:1}}
@keyframes bdflash{0%{opacity:0}12%{opacity:1}100%{opacity:0}}
@keyframes bdbeat{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}
`}</style>
      {isWin && [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23].map(i=>(<span key={i} className="absolute select-none z-20" style={{left:((i*4.3)%97)+"%",top:"-8px",fontSize:(14+(i%4)*7)+"px",animation:"bdconf "+(1.5+(i%4)*0.55)+"s linear "+(i*0.14)+"s infinite"}}>{["★","✦","✧","◆","✶","✦","✷","♛"][i%8]}</span>))}
      <div className="relative w-full max-w-md max-h-[94vh] overflow-y-auto rounded-3xl p-5 text-center" style={{background:"linear-gradient(180deg,#170f02,#2a1a05 45%,#3b2408)", border:"2px solid rgba(251,191,36,.5)", boxShadow:"0 0 70px rgba(251,191,36,.3)"}} onClick={e=>e.stopPropagation()}>
        {isWin && <div className="absolute -inset-24 -z-0 opacity-30 pointer-events-none" style={{background:"conic-gradient(from 0deg,#fbbf24 0deg,transparent 12deg,#fbbf24 24deg,transparent 36deg,#fbbf24 48deg,transparent 60deg,#fbbf24 72deg,transparent 84deg,#fbbf24 96deg,transparent 108deg,#fbbf24 120deg,transparent 132deg,#fbbf24 144deg,transparent 156deg,#fbbf24 168deg,transparent 180deg,#fbbf24 192deg,transparent 204deg,#fbbf24 216deg,transparent 228deg,#fbbf24 240deg,transparent 252deg,#fbbf24 264deg,transparent 276deg,#fbbf24 288deg,transparent 300deg,#fbbf24 312deg,transparent 324deg,#fbbf24 336deg,transparent 348deg)", animation:"bdrays 14s linear infinite"}}/>}
        <div className="relative">
          <div className="text-4xl mb-1" style={{animation:isWin?"bdglow 1.6s ease-in-out infinite":"none",color:"#fbbf24"}}>★</div>
          <div className="text-xl font-black tracking-wide" style={{background:"linear-gradient(90deg,#fde68a,#f59e0b,#fbbf24)", WebkitBackgroundClip:"text", color:"transparent"}}>BALLON D'OR {year}{demo ? " · EXEMPLE" : ""}</div>
          <div className="text-[11px] font-bold text-amber-200/70 mb-3">Saison {year-1}/{String(year).slice(2)} · Classement des 30 meilleurs joueurs du monde</div>
          {isWin ? (
            <div>
              <div className="absolute -inset-10 z-30 pointer-events-none" style={{background:"radial-gradient(circle at 50% 38%, rgba(255,255,255,.95), rgba(251,191,36,.5) 30%, transparent 60%)", animation:"bdflash 1.3s ease-out forwards"}}/>
              <div className="relative text-7xl mb-1" style={{animation:"bdwin .8s cubic-bezier(.2,.9,.3,1.4), bdglow 1.5s ease-in-out .8s infinite",color:"#fbbf24"}}>★</div>
              <div className="text-[13px] font-black text-amber-300 mb-2 tracking-widest relative" style={{animation:"bdbeat 1s ease-in-out infinite"}}>LE VAINQUEUR EST…</div>
              <div className="relative" style={{animation:"bdwin .9s cubic-bezier(.15,.9,.25,1.35) .15s both"}}>
                <BdCard e={cur} rank={1} big/>
              </div>
              {cur.mine && <div className="mt-3 text-lg font-black text-amber-300 relative" style={{animation:"bdbeat .85s ease-in-out infinite"}}> UN JOUEUR DU FC GAB REMPORTE LE BALLON D'OR !</div>}
              <button onClick={onClose} className="mt-4 px-6 py-2.5 rounded-full font-black text-sm text-amber-950 relative" style={{background:"linear-gradient(90deg,#fde68a,#fbbf24)", boxShadow:"0 4px 20px rgba(251,191,36,.55)"}}> TERMINER LA CÉRÉMONIE</button>
            </div>
          ) : (
            <div>
              <BdCard e={cur} rank={rank}/>
              <div className="flex justify-center gap-1 mt-3 min-h-[22px]">
                {lastShown.map((x, i)=>(<span key={i} className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-black/40 text-amber-200/80 border border-amber-200/20">{top.length - (idx - i - 1)}<span className="text-white/40"> {x.name.split(" ").pop()}</span></span>))}
              </div>
              <div className="text-[10px] font-black text-white/40 mt-2">TOUCHE L'ÉCRAN POUR RÉVÉLER LE SUIVANT · {idx + 1}/30</div>
              <button onClick={()=>setIdx(top.length - 1)} className="mt-2 px-4 py-1.5 rounded-full text-[10px] font-black bg-white/10 text-white/70 border border-white/20"> PASSER AU VAINQUEUR</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
