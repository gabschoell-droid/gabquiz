// components/Compo — extrait du mono-fichier App.jsx (refacto module), code inchangé
import { useState, useEffect } from "react";
import { eR } from "../lib/rng.js";
import { SHIRT_OF } from "../data/clubs.js";
import { natOf, playerById, rarity } from "../data/players.js";
import { Bdg, PlayerFace } from "./Faces.jsx";
import { out } from "../audio/audio.js";
import { FilterBtn } from "./FilterBtn.jsx";

export const FORMATIONS = {
  "4-3-3": [
    {p:"G",x:50,y:90},{p:"DG",x:14,y:74},{p:"DC",x:37,y:78},{p:"DC",x:63,y:78},{p:"DD",x:86,y:74},
    {p:"MC",x:28,y:52},{p:"MDC",x:50,y:62},{p:"MC",x:72,y:52},
    {p:"AG",x:16,y:26},{p:"AC",x:50,y:19},{p:"AD",x:84,y:26}
  ],
  "4-4-2": [
    {p:"G",x:50,y:90},{p:"DG",x:14,y:74},{p:"DC",x:37,y:78},{p:"DC",x:63,y:78},{p:"DD",x:86,y:74},
    {p:"MG",x:14,y:48},{p:"MC",x:38,y:55},{p:"MC",x:62,y:55},{p:"MD",x:86,y:48},
    {p:"AC",x:38,y:22},{p:"AC",x:62,y:22}
  ],
  "4-2-3-1": [
    {p:"G",x:50,y:90},{p:"DG",x:14,y:74},{p:"DC",x:37,y:78},{p:"DC",x:63,y:78},{p:"DD",x:86,y:74},
    {p:"MDC",x:37,y:60},{p:"MDC",x:63,y:60},
    {p:"MG",x:14,y:40},{p:"MO",x:50,y:42},{p:"MD",x:86,y:40},
    {p:"AC",x:50,y:20}
  ],
  "3-5-2": [
    {p:"G",x:50,y:90},{p:"DC",x:30,y:77},{p:"DC",x:50,y:81},{p:"DC",x:70,y:77},
    {p:"DG",x:10,y:50},{p:"MC",x:32,y:52},{p:"MDC",x:50,y:63},{p:"MC",x:68,y:52},{p:"DD",x:90,y:50},
    {p:"AC",x:38,y:22},{p:"AC",x:62,y:22}
  ],
  "5-3-2": [
    {p:"G",x:50,y:90},{p:"DG",x:10,y:68},{p:"DC",x:31,y:78},{p:"DC",x:50,y:82},{p:"DC",x:69,y:78},{p:"DD",x:90,y:68},
    {p:"MC",x:28,y:50},{p:"MDC",x:50,y:58},{p:"MC",x:72,y:50},
    {p:"AC",x:38,y:23},{p:"AC",x:62,y:23}
  ],
  "3-4-3": [
    {p:"G",x:50,y:90},{p:"DC",x:30,y:78},{p:"DC",x:50,y:82},{p:"DC",x:70,y:78},
    {p:"MG",x:12,y:50},{p:"MC",x:36,y:55},{p:"MC",x:64,y:55},{p:"MD",x:88,y:50},
    {p:"AG",x:18,y:24},{p:"AC",x:50,y:19},{p:"AD",x:82,y:24}
  ],
  "4-1-4-1": [
    {p:"G",x:50,y:90},{p:"DG",x:14,y:74},{p:"DC",x:37,y:78},{p:"DC",x:63,y:78},{p:"DD",x:86,y:74},
    {p:"MDC",x:50,y:63},
    {p:"MG",x:14,y:42},{p:"MC",x:38,y:46},{p:"MC",x:62,y:46},{p:"MD",x:86,y:42},
    {p:"AC",x:50,y:20}
  ],
  "4-2-2-2": [
    {p:"G",x:50,y:90},{p:"DG",x:14,y:74},{p:"DC",x:37,y:78},{p:"DC",x:63,y:78},{p:"DD",x:86,y:74},
    {p:"MDC",x:37,y:62},{p:"MDC",x:63,y:62},
    {p:"MO",x:30,y:38},{p:"MO",x:70,y:38},
    {p:"AC",x:38,y:20},{p:"AC",x:62,y:20}
  ],
  "4-1-2-1-2": [
    {p:"G",x:50,y:90},{p:"DG",x:14,y:74},{p:"DC",x:37,y:78},{p:"DC",x:63,y:78},{p:"DD",x:86,y:74},
    {p:"MDC",x:50,y:65},
    {p:"MC",x:26,y:48},{p:"MC",x:74,y:48},
    {p:"MO",x:50,y:38},
    {p:"AC",x:38,y:19},{p:"AC",x:62,y:19}
  ],
  "5-4-1": [
    {p:"G",x:50,y:90},{p:"DG",x:10,y:66},{p:"DC",x:31,y:78},{p:"DC",x:50,y:82},{p:"DC",x:69,y:78},{p:"DD",x:90,y:66},
    {p:"MG",x:16,y:46},{p:"MC",x:39,y:52},{p:"MC",x:61,y:52},{p:"MD",x:84,y:46},
    {p:"AC",x:50,y:20}
  ]
};
export const FAMILIES = { G:["G"], D:["DC","DD","DG"], M:["MDC","MC","MO","MD","MG"], A:["AC","AD","AG"] };
export function famOf(p){ for(const k in FAMILIES){ if(FAMILIES[k].indexOf(p)>=0) return k; } return "M"; }
export const SORT_LABEL = { G:"GARDIEN", DC:"DÉFENSEUR", DD:"DÉFENSEUR", DG:"DÉFENSEUR", MDC:"MILIEU", MC:"MILIEU", MO:"MILIEU", MD:"MILIEU", MG:"MILIEU", AC:"ATTAQUANT", AD:"ATTAQUANT", AG:"ATTAQUANT" };
export const POS_PEN = {};
export function setPen(a,b,v){ POS_PEN[a+"|"+b]=v; POS_PEN[b+"|"+a]=v; }
setPen("MDC","DC",2); setPen("MD","DD",2); setPen("MG","DG",2);
setPen("MDC","DD",3); setPen("MDC","DG",3); setPen("MD","DC",4); setPen("MG","DC",4); setPen("MD","DG",4); setPen("MG","DD",4);
setPen("MC","DC",3); setPen("MO","DC",4); setPen("MC","DD",3); setPen("MO","DD",4); setPen("MC","DG",3); setPen("MO","DG",4);
setPen("MDC","MC",0); setPen("MC","MO",0); setPen("MO","MDC",0); setPen("MDC","MD",0); setPen("MDC","MG",0); setPen("MD","MC",0); setPen("MG","MC",0); setPen("MD","MO",0); setPen("MG","MO",0); setPen("MD","MDC",0); setPen("MG","MDC",0); setPen("MD","MG",0);
setPen("DC","DD",0); setPen("DC","DG",0); setPen("DD","DG",0);
setPen("AC","AD",0); setPen("AC","AG",0); setPen("AD","AG",0);
setPen("MO","AC",1); setPen("MO","AD",2); setPen("MO","AG",2); setPen("MC","AC",2); setPen("MC","AD",3); setPen("MC","AG",3);
setPen("MDC","AC",3); setPen("MDC","AD",3); setPen("MDC","AG",3); setPen("MD","AC",2); setPen("MG","AC",2); setPen("MD","AG",3); setPen("MG","AD",3);
setPen("DD","AD",4); setPen("DG","AG",4); setPen("DD","AC",5); setPen("DG","AC",5); setPen("DD","AG",5); setPen("DG","AD",5); setPen("DC","AC",6); setPen("DC","AD",6); setPen("DC","AG",6);
export function penaltyOf(slot, p){
  if(!p) return 0;
  if(slot===p) return 0;
  if(famOf(slot)===famOf(p)) return 0;
  if(POS_PEN[slot+"|"+p]!==undefined) return POS_PEN[slot+"|"+p];
  if(slot==="G"||p==="G") return 12;
  const fa=famOf(slot), fb=famOf(p);
  if(fa==="D"&&fb==="M") return 3; if(fa==="M"&&fb==="D") return 3;
  if(fa==="M"&&fb==="A") return 2; if(fa==="A"&&fb==="M") return 2;
  if(fa==="D"&&fb==="A") return 6; if(fa==="A"&&fb==="D") return 6;
  return 4;
}
export function compat(slot, p){ if(!p) return -1; const pen=penaltyOf(slot,p); return pen===0?2 : pen<=2?1 : 0; }
export function effRating(p, slotPos){ return Math.max(1, p.rating - penaltyOf(slotPos, p.pos)); }

export function SlotPicker({ slotIdx, slotPos, slots, collected, onPick, onRemove, onClose }){
  const [fam, setFam] = useState("ALL");
  const all = collected.map(playerById).filter(Boolean);
  const list = all.slice().sort((a,b)=> penaltyOf(slotPos,a.pos)-penaltyOf(slotPos,b.pos) || b.rating-a.rating);
  const shown = fam==="ALL"? list : list.filter(p=>famOf(p.pos)===fam);
  const cur = slots[slotIdx];
  const cols = { ok:"#34d399", mid:"#f59e0b", bad:"#ef4444" };
  return (
    <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/70" onClick={onClose}>
      <div className="w-full max-w-md rounded-t-2xl sm:rounded-2xl max-h-[80vh] flex flex-col" style={{background:"#0d1226"}} onClick={e=>e.stopPropagation()}>
        <div className="flex items-center gap-2 p-3" style={{background:"linear-gradient(90deg,#0e7a3c,#0b5e2f)"}}>
          <div className="flex-1 text-base font-black text-white">Choisir : {SORT_LABEL[slotPos]} <span className="text-white/70 text-xs">({slotPos})</span></div>
          <button onClick={onClose} className="w-9 h-9 rounded-full bg-black/30 text-white text-lg leading-none">✕</button>
        </div>
        <div className="text-[10px] text-white/50 px-3 pt-2">✓ 0 malus si bien placé · plus le poste est loin, plus le malus est grand</div>
        <div className="flex flex-wrap gap-1.5 p-3">
          {[["ALL","Tout"],["G","Gardiens"],["D","Défenseurs"],["M","Milieux"],["A","Attaquants"]].map(fl=>(
            <FilterBtn key={fl[0]} active={fam===fl[0]} onClick={()=>setFam(fl[0])} accent="#34d399">{fl[1]}</FilterBtn>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto px-3 pb-3 flex flex-col gap-1.5">
          {shown.map(p=>{
            const pen = penaltyOf(slotPos, p.pos);
            const eff = effRating(p, slotPos);
            const col = pen===0? cols.ok : pen<=2? cols.mid : cols.bad;
            const rar = rarity(p.rating);
            const inXI = Object.values(slots).indexOf(p.id)>=0 && cur!==p.id;
            return (
              <button key={p.id} onClick={()=>onPick(p.id)} className="flex items-center gap-2 rounded-xl p-2 text-left" style={{background:"rgba(255,255,255,.05)", border:"1px solid "+col}}>
                <span className="w-12 text-center text-[11px] font-black shrink-0" style={{color:col}}>{pen===0? "✓ 0" : "−"+pen}</span>
                <span className="w-9 text-center shrink-0">
                  <span className="block text-lg font-black leading-none" style={{color:rar.c1}}>{eff}</span>
                  {eff!==p.rating && <span className="block text-[9px] leading-none text-white/40 line-through">{p.rating}</span>}
                </span>
                <PlayerFace name={p.name} nat={natOf(p.name,p.club.lg)} colors={p.club.colors} pattern={SHIRT_OF[p.club.id]||"solid"} size={36}/>
                <span className="flex-1 min-w-0">
                  <span className="block text-sm font-black text-white truncate">{p.name}</span>
                  <span className="block text-[10px] text-white/60">{p.pos} · <Bdg id={p.club.id} size={11}/> {p.club.club}{inXI? " · déjà sur le terrain (sera déplacé)":""}</span>
                </span>
                <span className="text-xl shrink-0">{rar.medal}</span>
              </button>
            );
          })}
        </div>
        {cur && (
          <div className="p-3 border-t" style={{borderColor:"rgba(255,255,255,.1)"}}>
            <button onClick={onRemove} className="w-full py-2 rounded-xl font-bold text-sm" style={{background:"#7f1d1d", color:"#fff"}}>Retirer {playerById(cur).name}</button>
          </div>
        )}
      </div>
    </div>
  );
}

export function CompoView({ collected }){
  const KEY = "paniniXI_final_v1";
  const load = ()=>{ try{ const s=localStorage.getItem(KEY); if(s){ const o=JSON.parse(s); if(o && FORMATIONS[o.form]) return {form:o.form, slots:o.slots||{}}; } }catch(e){} return {form:"4-3-3", slots:{}}; };
  const [state, setState] = useState(load);
  const [pickerSlot, setPickerSlot] = useState(null);
  const form = state.form, slots = state.slots;
  useEffect(()=>{ try{ localStorage.setItem(KEY, JSON.stringify(state)); }catch(e){} },[state]);
  const layout = FORMATIONS[form];
  const assign = (i,pid)=> setState(s=>{ const ns={...s.slots}; Object.keys(ns).forEach(k=>{ if(ns[k]===pid) delete ns[k]; }); ns[i]=pid; return {form:s.form, slots:ns}; });
  const removeAt = i => setState(s=>{ const ns={...s.slots}; delete ns[i]; return {form:s.form, slots:ns}; });
  const autoFill = ()=>{
    const avail = collected.map(playerById).filter(Boolean).sort((a,b)=>b.rating-a.rating);
    const ns={};
    avail.forEach(p=>{
      let best=-1, bs=Infinity;
      layout.forEach((s,i)=>{ if(ns[i]!==undefined) return; const pen=penaltyOf(s.p,p.pos); if(pen>2) return; const sc=pen*1000 - p.rating; if(sc<bs){ bs=sc; best=i; } });
      if(best>=0) ns[best]=p.id;
    });
    avail.forEach(p=>{
      if(Object.values(ns).indexOf(p.id)>=0) return;
      let best=-1, bs=Infinity;
      layout.forEach((s,i)=>{ if(ns[i]!==undefined) return; const sc=penaltyOf(s.p,p.pos)*1000 - p.rating; if(sc<bs){ bs=sc; best=i; } });
      if(best>=0) ns[best]=p.id;
    });
    setState({form:form, slots:ns});
  };
  const entries = layout.map((s,i)=>({s:s, i:i, p: slots[i]? playerById(slots[i]) : null})).filter(e=>e.p);
  const avg = entries.length? entries.reduce((t,e)=>t+effRating(e.p, e.s.p),0)/entries.length : 0;
  const clubCount = {};
  entries.forEach(e=>{ clubCount[e.p.club.id]=(clubCount[e.p.club.id]||0)+1; });
  const synPct = entries.length? Math.round(100*Math.max.apply(null,Object.values(clubCount))/11) : 0;
  const bench = collected.filter(id=>Object.values(slots).indexOf(id)<0).map(playerById).filter(Boolean).sort((a,b)=>b.rating-a.rating);
  return (
    <div className="w-full mx-auto p-4 pb-24">
      {/* HEADER STYLÉ */}
      <div className="relative rounded-2xl overflow-hidden mb-3 p-4" style={{background:"linear-gradient(135deg,#1e1b4b 0%,#312e81 45%,#0e7a3c 100%)", boxShadow:"0 10px 30px rgba(0,0,0,.45)"}}>
        <span className="fut-sheen"/>
        <style>{`@keyframes heropulse{0%,100%{opacity:.55}50%{opacity:1}}`}</style>
        {(()=>{let o=null;try{o=(JSON.parse(eR())||{}).out||{};}catch(e){}return Object.keys(o).length>0?<div className="text-[11px] font-bold text-red-300 mb-2"> INFIRMERIE : {Object.entries(o).map(x=>x[0]+"("+x[1]+")").join(" · ")}</div>:null;})()}
        <div className="absolute inset-0" style={{background:"radial-gradient(circle at 18% 8%, rgba(250,204,21,.28), transparent 45%), radial-gradient(circle at 88% 92%, rgba(52,211,153,.32), transparent 40%)"}}/>
        <div className="relative flex items-center gap-4">
          <div className="text-center rounded-2xl px-4 py-2 shrink-0" style={{background:"linear-gradient(160deg,#fbbf24,#d97706)", boxShadow:"0 0 26px rgba(251,191,36,.55)"}}>
            <div className="text-4xl font-black text-white leading-none" style={{textShadow:"0 2px 6px rgba(0,0,0,.4)"}}>{entries.length? avg.toFixed(1):"—"}</div>
            <div className="text-[9px] font-black tracking-widest text-white/90">NOTE DU XI</div>
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-lg font-black tracking-wide" style={{background:"linear-gradient(90deg,#fde68a,#f59e0b,#fbbf24,#fde68a)",WebkitBackgroundClip:"text",color:"transparent",textShadow:"0 0 24px rgba(245,158,11,.35)"}}> MON XI ULTIMATE TEAM</div>
            <div className="text-[11px] font-bold text-white/80">{entries.length}/11 titulaires <span className="text-white/30">·  v4.2</span></div>
            <div className="mt-1.5 h-2 rounded-full overflow-hidden bg-black/35">
              <div className="h-full rounded-full" style={{width:(entries.length/11*100)+"%", background:"linear-gradient(90deg,#34d399,#fbbf24)", boxShadow:"0 0 10px #fbbf2488", animation:"heropulse 2s ease-in-out infinite"}}/>
            </div>
          </div>
          <div className="flex flex-col gap-1.5 shrink-0">
            <button onClick={autoFill} className="px-3 py-1.5 rounded-full text-[11px] font-black" style={{background:"linear-gradient(90deg,#6366f1,#8b5cf6)",color:"#fff",boxShadow:"0 0 14px rgba(139,92,246,.5)"}}> Compo auto</button>
            <button onClick={()=>setState({form:form, slots:{}})} className="px-3 py-1.5 rounded-full text-[11px] font-bold" style={{background:"rgba(0,0,0,.35)",color:"rgba(255,255,255,.75)",border:"1px solid rgba(255,255,255,.2)"}}>Tout effacer</button>
          </div>
        </div>
      </div>
      {/* FORMATIONS */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        {Object.keys(FORMATIONS).map(f=>(
          <FilterBtn key={f} active={form===f} onClick={()=>setState({form:f, slots:slots})} accent="#34d399"> {f}</FilterBtn>
        ))}
      </div>
      {/* TERRAIN */}
      <div className="relative w-full max-w-2xl mx-auto rounded-2xl overflow-hidden" style={{aspectRatio:"3/4", background:"linear-gradient(180deg,#064e22 0%,#0c7a3d 28%,#0e9450 50%,#0c7a3d 72%,#064e22 100%)", border:"2px solid rgba(255,255,255,.25)", boxShadow:"0 18px 40px rgba(0,0,0,.55), inset 0 0 90px rgba(0,0,0,.35)"}}>
        <div className="absolute inset-0" style={{background:"repeating-linear-gradient(180deg, rgba(255,255,255,.05) 0 14px, transparent 14px 28px)"}}/>
        <div className="absolute inset-0" style={{background:"radial-gradient(circle at 50% 45%, transparent 55%, rgba(0,0,0,.45))"}}/>
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 130" preserveAspectRatio="none">
          <rect x="2" y="2" width="96" height="126" fill="none" stroke="rgba(255,255,255,.5)" strokeWidth="0.6"/>
          <line x1="2" y1="65" x2="98" y2="65" stroke="rgba(255,255,255,.5)" strokeWidth="0.6"/>
          <circle cx="50" cy="65" r="9" fill="none" stroke="rgba(255,255,255,.5)" strokeWidth="0.6"/>
          <rect x="25" y="2" width="50" height="16" fill="none" stroke="rgba(255,255,255,.5)" strokeWidth="0.6"/>
          <rect x="38" y="2" width="24" height="7" fill="none" stroke="rgba(255,255,255,.5)" strokeWidth="0.6"/>
          <rect x="25" y="112" width="50" height="16" fill="none" stroke="rgba(255,255,255,.5)" strokeWidth="0.6"/>
          <rect x="38" y="121" width="24" height="7" fill="none" stroke="rgba(255,255,255,.5)" strokeWidth="0.6"/>
        </svg>
        {layout.map((s,i)=>{
          const p = slots[i]? playerById(slots[i]) : null;
          const pen = p? penaltyOf(s.p, p.pos) : 0;
          const bcol = !p? "rgba(255,255,255,.4)" : pen===0? "#34d399" : pen<=2? "#f59e0b" : "#ef4444";
          const eff = p? effRating(p, s.p) : 0;
          return (
            <button key={i} className="absolute" style={{left:s.x+"%", top:s.y+"%", transform:"translate(-50%,-50%)"}} onClick={()=>setPickerSlot(i)}>
              {p ? (
                <div className="text-center transition-transform hover:scale-110" style={{width:64, borderRadius:12, background:rarity(p.rating).bg, border:"2px solid "+bcol, padding:"3px 3px 1px", boxShadow:"0 0 14px "+bcol+"88, 0 4px 10px rgba(0,0,0,.5)"}}>
                  <div className="flex justify-between items-start text-[10px] font-black text-white px-0.5">
                    <span>{eff}{eff!==p.rating && <span className="text-[7px] text-white/50 line-through ml-0.5">{p.rating}</span>}</span>
                    <span style={{color:bcol}}>{s.p}</span>
                  </div>
                  <PlayerFace name={p.name} nat={natOf(p.name,p.club.lg)} colors={p.club.colors} pattern={SHIRT_OF[p.club.id]||"solid"} size={40}/>
                  <div className="text-[8.5px] font-bold text-white truncate" style={{textShadow:"0 1px 2px #000"}}>{p.name}</div>
                  <div className="text-[9px] leading-none"><Bdg id={p.club.id} size={12}/></div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center transition-transform hover:scale-110" style={{width:64,height:78,borderRadius:12,border:"2px dashed rgba(255,255,255,.45)",background:"rgba(0,0,0,.28)"}}>
                  <div className="text-white/70 text-lg leading-none">＋</div>
                  <div className="text-[8.5px] font-black text-white/80 mt-0.5">{SORT_LABEL[s.p]}</div>
                </div>
              )}
            </button>
          );
        })}
      </div>
      {entries.length<11 && <div className="text-center text-[11px] text-white/40 mt-2">Clique sur un poste pour choisir un de tes joueurs collectés.</div>}
      {/* BANC */}
      <div className="mt-4">
        <div className="text-[9px] font-black text-white/70 mb-1.5 tracking-wide"> BANC — {bench.length} joueur{bench.length>1?"s":""} dispo{bench.length>1?"s":""}{bench.length===0?"(tout le monde est titulaire !)":""}</div>
        <div className="flex gap-2 flex-wrap">
          {bench.map(p=>{
            const rar=rarity(p.rating);
            return (
              <div key={p.id} className="text-center transition-transform hover:scale-110 hover:-translate-y-1" style={{width:60, borderRadius:12, background:rar.bg, border:"1px solid "+rar.c1, padding:"3px 3px 1px", boxShadow:"0 0 12px "+rar.c1+"55, 0 4px 8px rgba(0,0,0,.4)"}}>
                <div className="flex justify-between text-[9px] font-black text-white px-0.5"><span>{p.rating}</span><span>{p.pos}</span></div>
                <PlayerFace name={p.name} nat={natOf(p.name,p.club.lg)} colors={p.club.colors} pattern={SHIRT_OF[p.club.id]||"solid"} size={36}/>
                <div className="text-[8px] font-bold text-white truncate">{p.name}</div>
                <div className="text-[8px] leading-none"><Bdg id={p.club.id} size={12}/></div>
              </div>
            );
          })}
        </div>
      </div>
      {pickerSlot!==null && <SlotPicker slotIdx={pickerSlot} slotPos={layout[pickerSlot].p} slots={slots} collected={collected} onPick={(pid)=>{assign(pickerSlot,pid);setPickerSlot(null);}} onRemove={()=>{removeAt(pickerSlot);setPickerSlot(null);}} onClose={()=>setPickerSlot(null)} />}
    </div>
  );
}

/* =====  MATCH &  BOUTIQUE ===== */
export function loadXIRaw(){ try{ const s=localStorage.getItem("paniniXI_final_v1"); if(s){ const o=JSON.parse(s); if(o && FORMATIONS[o.form]) return o; } }catch(e){} return {form:"4-3-3", slots:{}}; }
export function xiStrength(){
  const st=loadXIRaw(); const layout=FORMATIONS[st.form];
  const ent=layout.map((s,i)=> st.slots[i]? {p:playerById(st.slots[i]), slot:s.p} : null).filter(e=>e&&e.p);
  if(!ent.length) return {n:0, avg:0, syn:0};
  const avg=ent.reduce((t,e)=>t+effRating(e.p,e.slot),0)/ent.length;
  const cc={}; ent.forEach(e=>{ cc[e.p.club.id]=(cc[e.p.club.id]||0)+1; });
  const syn=Math.round(100*Math.max.apply(null,Object.values(cc))/11);
  return {n:ent.length, avg:avg, syn:syn};
}