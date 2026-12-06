// _restyle-app2.cjs — cartes club premium + barre de tri glass dans App.jsx.
const fs = require('fs');
const f = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/App.jsx';
let c = fs.readFileSync(f, 'utf8');

// --- carte club premium ---
const OLD_CARD = `<button key={c.id} onClick={()=>setOpenClub(c)}
              className="relative rounded-2xl p-0 text-left transition-transform hover:rotate-[-0.8deg] hover:scale-[1.03] active:scale-95"
              style={{background:"transparent", border:"none"}}>
              <div className="rounded-2xl overflow-hidden" style={{background:"#f4ead2", border:"3px solid #f4ead2", outline:"2px solid #17120d", boxShadow:"4px 4px 0 rgba(0,0,0,.4)"}}>
                <div className="flex items-center gap-2 px-2.5 py-2" style={{background:c.colors[0], borderBottom:"3px solid "+c.colors[1]}}>
                  <span className="text-3xl shrink-0"><Bdg id={c.id} size={26}/></span>
                  <div className="flex-1 min-w-0">
                    <div className="font-black text-sm truncate leading-tight" style={{color:"#f4ead2", textShadow:"1px 1px 0 rgba(0,0,0,.65)"}}>{c.club}</div>
                    <div className="text-[10px] font-bold" style={{color:"rgba(244,234,210,.8)"}}>{lg.flag} {lg.name}</div>
                  </div>
                  {done && <span className="text-lg shrink-0">✅</span>}
                </div>
                <div className="flex items-center gap-2 px-2.5 py-2">
                  <div className="flex-1 h-2.5 overflow-hidden rounded-full" style={{border:"2px solid #17120d",background:"#0a0806"}}>
                    <div className="h-full rounded-full" style={{width:(n/parseSquad(c).length*100)+"%", background:done?"#1e7a3c":"#e8b021"}}/>
                  </div>
                  <span className="text-[11px] font-black shrink-0" style={{color:"#17120d"}}>{n}/{c.id==="ico"?30:20}</span>
                </div>
              </div>
            </button>`;

const NEW_CARD = `<button key={c.id} onClick={()=>setOpenClub(c)}
              className="relative rounded-2xl p-3 text-left transition-all hover:scale-[1.04] active:scale-95 overflow-hidden"
              style={{background:"linear-gradient(140deg,"+c.colors[0]+","+c.colors[1]+")", border:"1px solid "+(done?"rgba(52,211,153,.85)":"rgba(255,255,255,.22)"), boxShadow:done?"0 0 22px rgba(52,211,153,.35), 0 8px 24px rgba(0,0,0,.45)":"0 8px 24px rgba(0,0,0,.45), 0 0 16px "+c.colors[0]+"55"}}>
              <span className="fut-sheen"/>
              <div className="relative flex items-center gap-2">
                <span className="text-3xl shrink-0"><Bdg id={c.id} size={26}/></span>
                <div className="flex-1 min-w-0">
                  <div className="font-black text-sm truncate text-white" style={{textShadow:"0 1px 3px rgba(0,0,0,.55)"}}>{c.club}</div>
                  <div className="text-[10px] text-white/80">{lg.flag} {lg.name}</div>
                </div>
                {done && <span className="text-lg shrink-0">✅</span>}
              </div>
              <div className="relative mt-2 flex items-center gap-2 rounded-full px-2 py-1" style={{background:"rgba(0,0,0,.38)"}}>
                <div className="flex-1 h-1.5 rounded-full bg-black/50 overflow-hidden">
                  <div className="h-full rounded-full" style={{width:(n/parseSquad(c).length*100)+"%", background:done?"linear-gradient(90deg,#34d399,#6ee7b7)":"linear-gradient(90deg,#fbbf24,#fde68a)", boxShadow:"0 0 8px rgba(251,191,36,.7)"}}/>
                </div>
                <span className="text-[10px] font-bold text-white">{n}/{c.id==="ico"?30:20}</span>
              </div>
            </button>`;

if (!c.includes(OLD_CARD)) { console.log('CARTE CLUB INTROUVABLE'); process.exit(1); }
c = c.replace(OLD_CARD, NEW_CARD);

// --- mini barre de tri -> pilules glass ---
const OLD_SORT = `{[["lg","🏟️ Par championnat"],["miss","⏳ Manquants 1ers"],["almost","🎯 Proches de finir"],["az","🔤 A→Z"]].map(t=>(
            <button key={t[0]} onClick={()=>setSort(t[0])} className={"pan-btn px-2 py-0.5 text-[9px] "+(sort===t[0]?"":"")} style={sort===t[0]?{background:"#e8b021",color:"#17120d"}:{background:"#2a2116",color:"#f4ead2"}}>{t[1]}</button>
          ))}`;
const NEW_SORT = `{[["lg","🏟️ Par championnat"],["miss","⏳ Manquants 1ers"],["almost","🎯 Proches de finir"],["az","🔤 A→Z"]].map(t=>(
            <button key={t[0]} onClick={()=>setSort(t[0])} className="px-2 py-0.5 rounded-full text-[9px] font-black border transition-all hover:scale-105 active:scale-95" style={sort===t[0]?{background:"linear-gradient(135deg,#f59e0b,#fbbf24)",color:"#1a1206",borderColor:"rgba(255,255,255,.5)",boxShadow:"0 0 12px rgba(251,191,36,.45)"}:{background:"rgba(255,255,255,.06)",color:"rgba(255,255,255,.6)",borderColor:"rgba(255,255,255,.14)"}}>{t[1]}</button>
          ))}`;
if (!c.includes(OLD_SORT)) { console.log('TRI INTROUVABLE'); process.exit(1); }
c = c.replace(OLD_SORT, NEW_SORT);

fs.writeFileSync(f, c);
console.log('cartes club + tri : premium OK');
