// _restyle-faces.cjs — PlayerCell / ClubModal / PlayerSheet en premium FUT.
const fs = require('fs');
const f = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/components/Faces.jsx';
let c = fs.readFileSync(f, 'utf8');

// --- PlayerCell : carte rareté premium ---
const OLD_PC = `<div onClick={()=>onSelect&&onSelect(p)} className="relative rounded-2xl overflow-hidden text-center cursor-pointer transition-transform hover:rotate-[-1.2deg] active:scale-95" style={{background:"#f4ead2", border:"2px solid #17120d", outline:"2px solid #f4ead2", boxShadow:"3px 3px 0 rgba(0,0,0,.4)"}}>
      {r.k==="icon" && <span className="panini-shine"/>}
      <div style={{background:r.c1, padding:"2px 0"}} className="flex items-center justify-between">
        <div className="text-[13px] font-black px-1" style={{color:"#17120d"}}>{p.rating}</div>
        <div className="text-[9px] font-black" style={{color:"#17120d"}}>{p.pos}</div>
      </div>
      <div className="flex justify-center pt-1.5 pb-0.5"><PlayerFace name={p.name} nat={nat} colors={KIT_OF[club.id]||club.colors} pattern={SHIRT_OF[club.id]||"solid"} pos={p.pos} size={44}/></div>
      <div className="text-[9px] leading-tight font-black px-1 truncate" style={{color:"#17120d"}}>{p.name}</div>
      <div className="text-[10px] leading-tight py-0.5">{r.medal}</div>
      <div style={{height:"4px", background:r.c2}}/>
    </div>`;

const NEW_PC = `<div onClick={()=>onSelect&&onSelect(p)} className="relative rounded-2xl overflow-hidden text-center cursor-pointer transition-all hover:scale-[1.05] active:scale-95" style={{background:r.bg, border:"1.5px solid "+r.c1, boxShadow:"0 8px 20px rgba(0,0,0,.45), 0 0 16px "+r.c1+"40"}}>
      {r.k==="icon" && <span className="panini-shine"/>}
      <span className="fut-sheen"/>
      <div className="relative flex items-center justify-between px-1.5 pt-1">
        <div className="text-[13px] font-black text-white" style={{textShadow:"0 1px 3px rgba(0,0,0,.7)"}}>{p.rating}</div>
        <div className="text-[9px] font-black text-white/90" style={{textShadow:"0 1px 3px rgba(0,0,0,.7)"}}>{p.pos}</div>
      </div>
      <div className="relative flex justify-center pt-0.5 pb-0.5"><PlayerFace name={p.name} nat={nat} colors={KIT_OF[club.id]||club.colors} pattern={SHIRT_OF[club.id]||"solid"} pos={p.pos} size={44}/></div>
      <div className="relative text-[9px] leading-tight font-black text-white px-1 truncate" style={{textShadow:"0 1px 3px rgba(0,0,0,.7)"}}>{p.name}</div>
      <div className="relative text-[10px] leading-tight py-0.5">{r.medal}</div>
    </div>`;

if (!c.includes(OLD_PC)) { console.log('PLAYERCELL INTROUVABLE'); process.exit(1); }
c = c.replace(OLD_PC, NEW_PC);

// --- PlayerSheet : fond premium ---
const OLD_PS = `<div className="w-full max-w-sm max-h-[94vh] overflow-y-auto rounded-2xl overflow-x-hidden relative" style={{background:"#f4ead2", color:"#17120d", border:"3px solid "+r.c1, outline:"2px solid #17120d", boxShadow:"5px 5px 0 rgba(0,0,0,.5)"}} onClick={e=>e.stopPropagation()}>
        <div className="sticky top-0 z-10 flex items-center justify-between px-3 py-2" style={{background:r.c1, borderBottom:"2px solid #17120d"}}>`;
const NEW_PS = `<div className="w-full max-w-sm max-h-[94vh] overflow-y-auto rounded-2xl overflow-x-hidden relative" style={{background:r.bg, color:"#fff", border:"2px solid "+r.c1, boxShadow:"0 0 40px "+r.c1+"66, 0 20px 50px rgba(0,0,0,.6)"}} onClick={e=>e.stopPropagation()}>
        <div className="sticky top-0 z-10 flex items-center justify-between px-3 py-2" style={{background:"linear-gradient(180deg,rgba(0,0,0,.4),transparent)"}}>`;
if (!c.includes(OLD_PS)) { console.log('PLAYERSHEET INTROUVABLE'); process.exit(1); }
c = c.replace(OLD_PS, NEW_PS);

// --- textes de la fiche : retour au blanc ---
c = c.replace(`<div className="text-[9px] font-bold" style={{color:"#17120d"}}>{p.pos} · {posLabel}</div>`, `<div className="text-[9px] font-bold text-white/80">{p.pos} · {posLabel}</div>`);
c = c.replace(`className="w-8 h-8 rounded-full text-base leading-none pan-btn" style={{background:"#17120d",color:"#f4ead2"}}>✕</button>`, `className="w-8 h-8 rounded-full text-base leading-none" style={{background:"rgba(0,0,0,.4)",color:"#fff",border:"1px solid rgba(255,255,255,.3)"}}>✕</button>`);
c = c.replace(`<div className="text-xl font-black text-center px-3 leading-tight pan-title" style={{fontSize:"22px"}}>{p.name}</div>`, `<div className="text-xl font-black text-white text-center px-3 leading-tight" style={{textShadow:"0 2px 8px rgba(0,0,0,.7)"}}>{p.name}</div>`);
c = c.replace(`<div className="text-[11px] font-bold mb-1.5" style={{color:"#3b2f1d"}}>{nat} {natName && <span className="opacity-70">· {natName}</span>}</div>`, `<div className="text-[11px] font-bold text-white/85 mb-1.5">{nat} {natName && <span className="text-white/70">· {natName}</span>}</div>`);
c = c.replace(`className="pan-btn px-3 py-1 text-[10px]" style={{background:"#17120d", color:"#f4ead2"}}>\n              👕 Maillot`, `className="px-3 py-1 rounded-full text-[10px] font-black border transition-all active:scale-95" style={{background:"rgba(0,0,0,.35)", color:"#fff", borderColor:"rgba(255,255,255,.35)"}}>\n              👕 Maillot`);
c = c.replace(`<span className="text-[10px] font-black tracking-widest uppercase" style={{color:"rgba(244,234,210,.6)"}}>{label}</span>`, `<span className="text-[10px] font-black tracking-widest text-white/50 uppercase">{label}</span>`);
c = c.replace(`<div className="text-sm font-black truncate" style={{color:"#f4ead2"}}>{value}</div>`, `<div className="text-sm font-black text-white truncate">{value}</div>`);
c = c.replace(`className="flex items-center justify-between gap-2 rounded-xl px-3 py-2" style={{background:"#17120d", boxShadow:"2px 2px 0 rgba(0,0,0,.3)"}}>`, `className="flex items-center justify-between gap-2 rounded-xl bg-black/30 border border-white/10 px-3 py-2">`);

// --- ClubModal : verre premium ---
c = c.replace(`<div className="w-full max-w-2xl rounded-2xl overflow-hidden" style={{background:"#221b12", border:"3px solid #f4ead2", outline:"2px solid #17120d", boxShadow:"6px 6px 0 rgba(0,0,0,.5)"}} onClick={e=>e.stopPropagation()}>`, `<div className="w-full max-w-2xl rounded-2xl overflow-hidden" style={{background:"linear-gradient(160deg,#0d1226,#161d3a)", border:"1px solid rgba(255,255,255,.18)", boxShadow:"0 24px 60px rgba(0,0,0,.6)"}} onClick={e=>e.stopPropagation()}>`);
c = c.replace(`<div className="flex items-center gap-3 p-4" style={{background:club.colors[0]}}>`, `<div className="flex items-center gap-3 p-4" style={{background:"linear-gradient(90deg,"+club.colors[0]+","+club.colors[1]+")"}}>`);

fs.writeFileSync(f, c);
console.log('Faces.jsx : premium OK');
