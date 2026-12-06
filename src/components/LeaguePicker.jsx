// components/LeaguePicker — choix du championnat à chaque début de saison
import { LEAGUES, CLUBS } from "../data/clubs.js";
import { Bdg } from "./Faces.jsx";

export function LeaguePicker({ onPick, onClose, title }){
  const five=LEAGUES.filter(l=>l.id!=="IC");
  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto" style={{background:"linear-gradient(180deg,#020617,#111827 55%,#1e1b4b)"}} onClick={onClose}>
      <div className="min-h-full flex items-center justify-center p-4" onClick={(e)=>e.stopPropagation()}>
        <div className="w-full max-w-2xl p-6 rounded-3xl" style={{background:"rgba(15,23,42,.6)",border:"1px solid rgba(255,255,255,.12)",boxShadow:"0 20px 60px rgba(0,0,0,.6)"}}>
          <div className="text-2xl font-black text-white mb-1">{title||"CHOISIS TON CHAMPIONNAT"}</div>
          <div className="text-[11px] font-bold text-white/50 mb-4">5 grands championnats · ta qualification européenne de la saison passée reste acquise, où que tu ailles</div>
          <div className="grid gap-2.5">
            {five.map(l=>{
              const cs=CLUBS.filter(c=>c.lg===l.id&&c.id!=="hul");
              return (
                <button key={l.id} onClick={()=>onPick(l.id)} className="rounded-2xl px-4 py-3 flex items-center gap-3 transition-all hover:scale-[1.02] active:scale-95 text-left" style={{background:"linear-gradient(90deg,"+l.accent+"66,rgba(0,0,0,.35))",border:"1px solid rgba(255,255,255,.18)"}}>
                  <div className="flex -space-x-1.5 shrink-0">
                    {cs.slice(0,5).map(c=>(<span key={c.id} style={{filter:"drop-shadow(0 1px 3px rgba(0,0,0,.7))"}}><Bdg id={c.id} size={26}/></span>))}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-lg font-black text-white leading-tight">{l.name.toUpperCase()}</div>
                    <div className="text-[10px] font-bold text-white/60">{l.country} · {cs.length} clubs · {cs.length===20?"38":"34"} journées</div>
                  </div>
                  <span className="shrink-0 text-[10px] font-black px-3 py-1.5 rounded-full" style={{background:"linear-gradient(90deg,#dc2626,#f59e0b)",color:"#fff",boxShadow:"0 0 12px rgba(245,158,11,.4)"}}>JOUER</span>
                </button>
              );
            })}
          </div>
          {onClose&&<button onClick={onClose} className="mt-4 w-full py-2.5 rounded-full text-[12px] font-black transition-all active:scale-95" style={{background:"rgba(255,255,255,.08)",color:"rgba(255,255,255,.7)",border:"1px solid rgba(255,255,255,.2)"}}>ANNULER</button>}
        </div>
      </div>
    </div>
  );
}
