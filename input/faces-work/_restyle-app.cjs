// _restyle-app.cjs — remplace le bloc header d'App.jsx par la version premium FUT.
const fs = require('fs');
const p = require('path');
const f = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/App.jsx';
let c = fs.readFileSync(f, 'utf8');

const OLD1 = `<div className="flex items-center gap-3">
            <span className="text-3xl">\u26bd</span>
            <div className="flex-1">
              <div className="inline-block px-2.5 py-0.5 pan-plate"><span className="pan-title text-[15px]">ALBUM PANINI</span><span className="text-[12px] font-black tracking-wider"> \u2014 PACK DU BOSS</span></div>
              <div className="text-[11px] mt-0.5" style={{color:"rgba(244,234,210,.6)"}}>Saison 2026/27 \u00b7 6 championnats \u00b7 1950 joueurs</div>
            </div>
            <div className="text-right">
              <div className="text-xl font-black" style={{color:"#e8b021"}}>{collected.length}<span className="opacity-40 text-sm">/{total}</span></div>
              <div className="text-[10px]" style={{color:"rgba(244,234,210,.55)"}}>CARTES COLLECT\u00c9ES</div>
            </div>
          </div>
          <div className="mt-2 h-2.5 rounded-full overflow-hidden" style={{border:"2px solid #17120d",background:"#0a0806",boxShadow:"2px 2px 0 rgba(0,0,0,.4)"}}>
            <div className="h-full transition-all" style={{width:Math.max(pct,1.2)+"%", background:"#e8b021"}}/>
          </div>`;

const NEW1 = `<div className="flex items-center gap-3">
            <span className="text-3xl">\u26bd</span>
            <div className="flex-1">
              <div className="text-lg font-black leading-tight" style={{background:"linear-gradient(90deg,#fde68a,#f59e0b,#fbbf24,#fde68a)",WebkitBackgroundClip:"text",color:"transparent",textShadow:"0 0 24px rgba(245,158,11,.35)"}}>ALBUM PANINI \u2014 PACK DU BOSS</div>
              <div className="text-[11px] text-white/50">Saison 2026/27 \u00b7 6 championnats \u00b7 1950 joueurs</div>
            </div>
            <div className="text-right">
              <div className="text-xl font-black text-emerald-400" style={{textShadow:"0 0 16px rgba(52,211,153,.5)"}}>{collected.length}<span className="text-white/40 text-sm">/{total}</span></div>
              <div className="text-[10px] text-white/50">CARTES COLLECT\u00c9ES</div>
            </div>
          </div>
          <div className="mt-2 h-2.5 rounded-full bg-white/10 overflow-hidden" style={{boxShadow:"inset 0 1px 3px rgba(0,0,0,.5)"}}>
            <div className="h-full rounded-full transition-all" style={{width:Math.max(pct,1.2)+"%", background:"linear-gradient(90deg,#f59e0b,#fbbf24,#fde68a)", boxShadow:"0 0 12px rgba(251,191,36,.6)"}}/>
          </div>`;

if (!c.includes(OLD1)) { console.log('BLOC 1 INTROUVABLE'); process.exit(1); }
c = c.replace(OLD1, NEW1);

// onglets : pan-btn plats -> pilules premium avec lueur
const navs = [
  ['setView(\\"album\\")', 'view===\"album\"', '\U0001F3C6 ALBUM', 'linear-gradient(135deg,#f59e0b,#fbbf24)', '#1a1206', 'rgba(251,191,36,.5)'],
];
const OLD_NAV = `<div className="mt-2 flex gap-2 flex-wrap">
            <button onClick={()=>setView("album")} className="pan-btn px-3 py-1 text-[11px]" style={{background:view==="album"?"#e8b021":"#2a2116",color:view==="album"?"#17120d":"#f4ead2"}}>🏆 ALBUM</button>
            <button onClick={()=>setView("compo")} className="pan-btn px-3 py-1 text-[11px]" style={{background:view==="compo"?"#1e7a3c":"#2a2116",color:view==="compo"?"#f4ead2":"#f4ead2"}}>⚡ MA COMPO</button>
            <button onClick={()=>setView("match")} className="pan-btn px-3 py-1 text-[11px]" style={{background:view==="match"&&mtab!=="tr"?"#d21f2e":"#2a2116",color:view==="match"&&mtab!=="tr"?"#f4ead2":"#f4ead2"}}>⚽ MATCH</button>
            <button onClick={()=>{setMtab("tr");setView("match");}} className="pan-btn px-3 py-1 text-[11px]" style={{background:view==="match"&&mtab==="tr"?"#7a4a12":"#2a2116",color:"#f4ead2"}}>📰 MERCATO</button>
            <button onClick={()=>setView("shop")} className="pan-btn px-3 py-1 text-[11px]" style={{background:view==="shop"?"#b45309":"#2a2116",color:"#f4ead2"}}>🛒 BOUTIQUE</button>
            <button onClick={()=>setExp(true)} title="Exporter la sauvegarde" className="pan-btn px-2.5 py-1 text-[11px]" style={{background:"#2a2116",color:"#f4ead2"}}>💾</button>`;

const NEW_NAV = `<div className="mt-2 flex gap-2 flex-wrap">
            <button onClick={()=>setView("album")} className="px-3 py-1 rounded-full text-[11px] font-black border transition-all hover:scale-105 active:scale-95" style={view==="album"?{background:"linear-gradient(135deg,#f59e0b,#fbbf24)",borderColor:"rgba(255,255,255,.5)",color:"#1a1206",boxShadow:"0 0 16px rgba(251,191,36,.5)"}:{background:"rgba(255,255,255,.06)",color:"rgba(255,255,255,.75)",borderColor:"rgba(255,255,255,.14)"}}>🏆 ALBUM</button>
            <button onClick={()=>setView("compo")} className="px-3 py-1 rounded-full text-[11px] font-black border transition-all hover:scale-105 active:scale-95" style={view==="compo"?{background:"linear-gradient(135deg,#059669,#34d399)",borderColor:"rgba(255,255,255,.5)",color:"#04120b",boxShadow:"0 0 16px rgba(52,211,153,.5)"}:{background:"rgba(255,255,255,.06)",color:"rgba(255,255,255,.75)",borderColor:"rgba(255,255,255,.14)"}}>⚡ MA COMPO</button>
            <button onClick={()=>setView("match")} className="px-3 py-1 rounded-full text-[11px] font-black border transition-all hover:scale-105 active:scale-95" style={view==="match"&&mtab!=="tr"?{background:"linear-gradient(135deg,#dc2626,#f59e0b)",borderColor:"rgba(255,255,255,.5)",color:"#fff",boxShadow:"0 0 16px rgba(245,158,11,.5)"}:{background:"rgba(255,255,255,.06)",color:"rgba(255,255,255,.75)",borderColor:"rgba(255,255,255,.14)"}}>⚽ MATCH</button>
            <button onClick={()=>{setMtab("tr");setView("match");}} className="px-3 py-1 rounded-full text-[11px] font-black border transition-all hover:scale-105 active:scale-95" style={view==="match"&&mtab==="tr"?{background:"linear-gradient(135deg,#92400e,#fbbf24)",borderColor:"rgba(255,255,255,.5)",color:"#fff",boxShadow:"0 0 16px rgba(251,191,36,.45)"}:{background:"rgba(255,255,255,.06)",color:"rgba(255,255,255,.75)",borderColor:"rgba(255,255,255,.14)"}}>📰 MERCATO</button>
            <button onClick={()=>setView("shop")} className="px-3 py-1 rounded-full text-[11px] font-black border transition-all hover:scale-105 active:scale-95" style={view==="shop"?{background:"linear-gradient(135deg,#b45309,#fbbf24)",borderColor:"rgba(255,255,255,.5)",color:"#fff",boxShadow:"0 0 16px rgba(251,191,36,.45)"}:{background:"rgba(255,255,255,.06)",color:"rgba(255,255,255,.75)",borderColor:"rgba(255,255,255,.14)"}}>🛒 BOUTIQUE</button>
            <button onClick={()=>setExp(true)} title="Exporter la sauvegarde" className="px-2.5 py-1 rounded-full text-[11px] font-black border transition-all hover:scale-105 active:scale-95" style={{background:"rgba(255,255,255,.06)",color:"rgba(255,255,255,.75)",borderColor:"rgba(255,255,255,.14)"}}>💾</button>`;

if (!c.includes(OLD_NAV)) { console.log('BLOC NAV INTROUVABLE'); process.exit(1); }
c = c.replace(OLD_NAV, NEW_NAV);

// pastille credits
const OLD_CO = `<div className="ml-auto flex items-center gap-1 px-2.5 py-0.5 rounded-sm" style={{background:"#e8b021",border:"2px solid #17120d",boxShadow:"3px 3px 0 rgba(0,0,0,.45)"}}>
              <span className="text-[13px]">💰</span><span className="text-[13px] font-black" style={{color:"#17120d"}}>{(eco.coins||0).toLocaleString("fr-FR")}</span>
            </div>`;
const NEW_CO = `<div className="ml-auto flex items-center gap-1 px-2.5 py-0.5 rounded-full" style={{background:"linear-gradient(135deg,#f59e0b,#fbbf24)",border:"1px solid rgba(255,255,255,.45)",boxShadow:"0 0 18px rgba(251,191,36,.45)"}}>
              <span className="text-[13px]">💰</span><span className="text-[13px] font-black" style={{color:"#1a1206"}}>{(eco.coins||0).toLocaleString("fr-FR")}</span>
            </div>`;
if (!c.includes(OLD_CO)) { console.log('BLOC CREDITS INTROUVABLE'); process.exit(1); }
c = c.replace(OLD_CO, NEW_CO);

fs.writeFileSync(f, c);
console.log('header App.jsx : premium OK');
