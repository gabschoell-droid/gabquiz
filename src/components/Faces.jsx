// components/Faces — vraies têtes des joueurs partout (vignette Wikipédia), plus d'avatar généré
import { useEffect, useId, useState } from "react";
import { AWAY_KIT_OF, AWAY_SHIRT_OF, COUNTRY_OF, KIT_OF, LEAGUES, LOGO_OF, SHIRT_OF, clubOf } from "../data/clubs.js";
import { NAT_OF_NAME, REAL_FACES, natOf, parseSquad, rarity } from "../data/players.js";
import { getWikiFace, requestWikiFace } from "../lib/wikiFace.js";

export function PlayerFace({ name, nat, colors, size=58, pattern, pos }){
  const key = (name||"").trim();
  const real = REAL_FACES[key] || REAL_FACES[key.split(" ").pop()];
  const [wiki, setWiki] = useState(() => getWikiFace(key));
  const [imgErr, setImgErr] = useState(false);
  useEffect(()=>{
    if(!key || real) return undefined;
    setImgErr(false);
    setWiki(getWikiFace(key));
    return requestWikiFace(key, setWiki);
  },[key, real]);
  const url = real || wiki;
  if(url && !imgErr) return <img src={url} alt={key} width={size} height={size} onError={()=>setImgErr(true)} style={{objectFit:"cover", objectPosition:"top", borderRadius:"50%", display:"block"}} />;
  // pas de vrai visage : avatar générique type FIFA/EA FC aux couleurs du club (gardien = casquette)
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const lighten = (hex, w) => {
    if(!/^#[0-9a-fA-F]{6}$/.test(hex||"")) return "#c9d2e2";
    const h = hex.slice(1);
    const m = c => Math.round(c + (255 - c) * w).toString(16).padStart(2, "0");
    return "#" + m(parseInt(h.slice(0,2),16)) + m(parseInt(h.slice(2,4),16)) + m(parseInt(h.slice(4,6),16));
  };
  const c1 = (colors && colors[0]) || "#334155";
  const gk = pos === "G";
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" alt={key} style={{borderRadius:"50%", display:"block", border:"1.5px solid "+c1, boxShadow:"inset 0 -14px 22px rgba(0,0,0,.08)"}}>
      <defs>
        <linearGradient id={"fifaAvBg"+uid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={lighten(c1, 0.84)}/>
          <stop offset="1" stopColor={lighten(c1, 0.64)}/>
        </linearGradient>
        <linearGradient id={"fifaAvSil"+uid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#232d4e"/>
          <stop offset="1" stopColor="#0b1226"/>
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill={"url(#fifaAvBg"+uid+")"}/>
      {gk && <path d="M33 31 C35 19 42 13.5 50 13.5 C58 13.5 65 19 67 31 Z" fill={"url(#fifaAvSil"+uid+")"}/>}
      <circle cx="50" cy="38" r="16.5" fill={"url(#fifaAvSil"+uid+")"}/>
      {gk && <rect x="63" y="26.5" width="9" height="4" rx="2" fill={"url(#fifaAvSil"+uid+")"}/>}
      <path d="M14 100 C15 78 28 68 50 63 C72 68 85 78 86 100 Z" fill={"url(#fifaAvSil"+uid+")"}/>
      <rect x="45.2" y="52" width="9.6" height="9" fill={"url(#fifaAvSil"+uid+")"}/>
    </svg>
  );
}

export function PlayerCell({ p, club, unlocked, onSelect }){
  const r = rarity(p.rating);
  const nat = natOf(p.name, club.lg);
  if(!unlocked){
    // dos de carte façon Panini : dégradé club + hachures + blason
    return (
      <div className="relative rounded-xl overflow-hidden text-center border" style={{background:"linear-gradient(160deg,"+club.colors[0]+","+club.colors[1]+")", borderColor:"rgba(255,255,255,.28)"}}>
        <div style={{position:"absolute", inset:0, background:"repeating-linear-gradient(45deg, rgba(255,255,255,.09) 0 5px, transparent 5px 10px)"}}/>
        <div className="relative pt-2 flex justify-center"><Bdg id={club.id} size={22}/></div>
        <div className="relative text-lg leading-none pt-0.5" style={{color:"#94a3b8"}}>?</div>
        <div className="relative text-[10px] font-bold text-white/85 truncate px-1" style={{textShadow:"0 1px 2px #000"}}>{p.name}</div>
        <div className="relative text-[9px] text-white/60 pb-1.5">{p.pos}</div>
      </div>
    );
  }
  return (
    <div onClick={()=>onSelect&&onSelect(p)} className="relative rounded-2xl overflow-hidden text-center cursor-pointer transition-all hover:scale-[1.05] active:scale-95" style={{background:r.bg, border:"1.5px solid "+r.c1, boxShadow:"0 8px 20px rgba(0,0,0,.45), 0 0 16px "+r.c1+"40"}}>
      {r.k==="icon" && <span className="panini-shine"/>}
      <span className="fut-sheen"/>
      <div className="relative flex items-center justify-between px-1.5 pt-1">
        <div className="text-[13px] font-black text-white" style={{textShadow:"0 1px 3px rgba(0,0,0,.7)"}}>{p.rating}</div>
        <div className="text-[9px] font-black text-white/90" style={{textShadow:"0 1px 3px rgba(0,0,0,.7)"}}>{p.pos}</div>
      </div>
      <div className="relative flex justify-center pt-0.5 pb-0.5"><PlayerFace name={p.name} nat={nat} colors={KIT_OF[club.id]||club.colors} pattern={SHIRT_OF[club.id]||"solid"} pos={p.pos} size={44}/></div>
      <div className="relative text-[9px] leading-tight font-black text-white px-1 truncate" style={{textShadow:"0 1px 3px rgba(0,0,0,.7)"}}>{p.name}</div>
      <div className="relative text-[10px] leading-tight py-0.5">{r.medal}</div>
    </div>
  );
}

export const POS_LABEL = { "G":"Gardien", "DD":"Latéral droit", "DG":"Latéral gauche", "DC":"Défenseur central", "MDC":"Milieu défensif", "MC":"Milieu central", "MIL":"Milieu", "MO":"Milieu offensif", "MG":"Milieu gauche", "MD":"Milieu droit", "AD":"Ailier droit", "AG":"Ailier gauche", "ATT":"Attaquant", "AC":"Avant-centre" };
export function PlayerSheet({ p, club, onClose }){
  const [away, setAway] = useState(false);
  const r = rarity(p.rating);
  const nat = natOf(p.name, club.lg);
  const kit = away ? (AWAY_KIT_OF[club.id]||["#9AA0A6","#FFFFFF"]) : (KIT_OF[club.id]||club.colors);
  const pat = away ? (AWAY_SHIRT_OF[club.id]||"solid") : (SHIRT_OF[club.id]||"solid");
  const lg = LEAGUES.find(l=>l.id===club.lg) || { flag:"", name:COUNTRY_OF[club.lg]||"Autres", country:COUNTRY_OF[club.lg]||"" };
  const natName = NAT_OF_NAME[nat] || COUNTRY_OF[club.lg] || "";
  const posLabel = POS_LABEL[p.pos] || p.pos;
  const row = (icon, label, value) => (
    <div className="flex items-center justify-between gap-2 rounded-xl bg-black/30 border border-white/10 px-3 py-2">
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-base">{icon}</span>
        <span className="text-[10px] font-black tracking-widest text-white/50 uppercase">{label}</span>
      </div>
      <div className="text-right min-w-0">
        <div className="text-sm font-black text-white truncate">{value}</div>
      </div>
    </div>
  );
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 bg-black/80 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-sm max-h-[94vh] overflow-y-auto rounded-2xl overflow-x-hidden relative" style={{background:r.bg, color:"#fff", border:"2px solid "+r.c1, boxShadow:"0 0 40px "+r.c1+"66, 0 20px 50px rgba(0,0,0,.6)"}} onClick={e=>e.stopPropagation()}>
        <div className="sticky top-0 z-10 flex items-center justify-between px-3 py-2" style={{background:"linear-gradient(180deg,rgba(0,0,0,.4),transparent)"}}>
          <div className="flex items-baseline gap-1 pl-1">
            <span className="text-4xl font-black" style={{color:"#17120d"}}>{p.rating}</span>
            <span className="text-[11px] font-black" style={{color:"#17120d"}}>{r.label}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-right">
              <div className="text-xl leading-none">{r.medal}</div>
              <div className="text-[9px] font-bold text-white/80">{p.pos} · {posLabel}</div>
            </div>
            <button onClick={onClose} className="w-8 h-8 rounded-full text-base leading-none" style={{background:"rgba(0,0,0,.4)",color:"#fff",border:"1px solid rgba(255,255,255,.3)"}}>✕</button>
          </div>
        </div>
        {/* joueur en grand */}
        <div className="flex flex-col items-center -mt-1">
          <div className="rounded-full" style={{filter:"drop-shadow(3px 3px 0 rgba(0,0,0,.35))"}}>
            <PlayerFace name={p.name} nat={nat} colors={kit} pattern={pat} pos={p.pos} size={140}/>
          </div>
          <div className="text-xl font-black text-white text-center px-3 leading-tight" style={{textShadow:"0 2px 8px rgba(0,0,0,.7)"}}>{p.name}</div>
          <div className="text-[11px] font-bold text-white/85 mb-1.5">{nat} {natName && <span className="text-white/70">· {natName}</span>}</div>
          <div className="flex justify-center mb-1.5">
            <button onClick={()=>setAway(!away)} className="px-3 py-1 rounded-full text-[10px] font-black border transition-all active:scale-95" style={{background:"rgba(0,0,0,.35)", color:"#fff", borderColor:"rgba(255,255,255,.35)"}}>
               Maillot : {away ? "Extérieur" : "Domicile"}
            </button>
          </div>
        </div>
        {/* caractéristiques */}
        <div className="px-3 pb-3 space-y-1.5">
          {row(<Bdg id={club.id} size={16}/>, "Club", club.club)}
          {row(lg.flag, "Championnat", lg.name + " · " + (lg.country||COUNTRY_OF[club.lg]||""))}
          {row("◆", away ? "Maillot extérieur" : "Maillot domicile", pat !== "solid" ? "Motif " + ({stripes:"rayé", hoops:"cerclé", halves:"moitiés", sash:"écharpe", band:"bande", diag:"dégradé", sleeves:"manches", scap:"bande scapulaire", three:"liserés", hoop:"ceinture"}[pat] || pat) : "Classique")}
          {row("★", "Rareté", r.medal + " " + r.label + (r.k==="icon" ? " · légendaire" : ""))}
        </div>
      </div>
    </div>
  );
}

const POS_GRP = { "G":"G","DC":"D","DD":"D","DG":"D","MDC":"M","MC":"M","MIL":"M","MO":"M","MG":"M","MD":"M","AD":"A","AG":"A","ATT":"A","AC":"A" };
export function ClubModal({ club, collected, onClose }){
  const sq = parseSquad(club);
  const [sel, setSel] = useState(null);
  const [pf, setPf] = useState("T");
  const [ord, setOrd] = useState("nat");
  const lg = LEAGUES.find(l=>l.id===club.lg);
  const n = sq.filter((_,i)=>collected.includes(club.id+"-"+i)).length;
  const rows = sq.map((p,i)=>({...p, oi:i}));
  const view = rows.filter(p=>pf==="T"||(POS_GRP[p.pos]||"A")===pf).sort((a,b)=>ord==="miss" ? (collected.includes(club.id+"-"+a.oi)?1:0)-(collected.includes(club.id+"-"+b.oi)?1:0) : ord==="have" ? (collected.includes(club.id+"-"+b.oi)?1:0)-(collected.includes(club.id+"-"+a.oi)?1:0) : a.oi-b.oi);
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-2 bg-black/70 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-2xl rounded-2xl overflow-hidden" style={{background:"linear-gradient(160deg,#0d1226,#161d3a)", border:"1px solid rgba(255,255,255,.18)", boxShadow:"0 24px 60px rgba(0,0,0,.6)"}} onClick={e=>e.stopPropagation()}>
        <div className="flex items-center gap-3 p-4" style={{background:"linear-gradient(90deg,"+club.colors[0]+","+club.colors[1]+")"}}>
          <span className="shrink-0" style={{filter:"drop-shadow(0 4px 8px rgba(0,0,0,.65)) drop-shadow(0 0 12px rgba(255,255,255,.3))"}}>
            <Bdg id={club.id} size={44}/>
          </span>
          <div className="flex-1 min-w-0">
            <div className="text-xl font-black text-white truncate">{club.club}</div>
            <div className="text-xs text-white/85">{lg.flag} {lg.name} · {lg.country}</div>
          </div>
          <div className="text-right">
            <div className="text-lg font-black text-white">{n}/{sq.length}</div>
            <div className="text-[10px] text-white/80">joueurs</div>
          </div>
          <button onClick={onClose} className="ml-1 w-9 h-9 rounded-full bg-black/30 text-white text-lg leading-none">✕</button>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 px-3 pt-2.5 pb-1">
          {[["T","Tous"],["G","G"],["D","D"],["M","M"],["A","A"]].map(t=>(
            <button key={t[0]} onClick={()=>setPf(t[0])} className={"px-2.5 py-1 rounded-full text-[10px] font-black border transition-transform active:scale-95 "+(pf===t[0]?"":"bg-black/30 text-white/60 border-white/15")} style={pf===t[0]?{background:"linear-gradient(90deg,"+club.colors[0]+","+club.colors[1]+")",color:"#fff",borderColor:"rgba(255,255,255,.45)"}:null}>{t[1]}</button>
          ))}
          <span className="ml-auto flex gap-1">
            {[["nat","Liste"],["miss","Manquants"],["have","Collectés"]].map(o=>(
              <button key={o[0]} onClick={()=>setOrd(o[0])} className={"px-2 py-1 rounded-full text-[10px] font-black border transition-transform active:scale-95 "+(ord===o[0]?"bg-amber-400 text-amber-950 border-amber-200":"bg-black/30 text-white/60 border-white/15")}>{o[1]}</button>
            ))}
          </span>
        </div>
        <div className="grid grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-2 p-3 max-h-[65vh] overflow-y-auto">
          {view.map(p=>(<PlayerCell key={p.oi} p={p} club={club} unlocked={collected.includes(club.id+"-"+p.oi)} onSelect={collected.includes(club.id+"-"+p.oi)?setSel:null} />))}
        </div>
      </div>
      {sel && <PlayerSheet p={sel} club={club} onClose={()=>setSel(null)} />}
    </div>
  );
}

export function Bdg({ id, size }){
  const L = LOGO_OF[id];
  const fb = id==="boss" ? "★" : (clubOf(id) ? clubOf(id).badge : "★");
  return L ? <img src={L} style={{height:(size||28)+"px",width:(size||28)+"px",objectFit:"contain",display:"inline-block",verticalAlign:"middle"}} alt=""/> : <span>{fb}</span>;
}
