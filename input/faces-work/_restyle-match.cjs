// _restyle-match.cjs — dashboard match en premium FUT (verre + dégradés + lueurs).
const fs = require('fs');
const f = 'C:/Users/gabsc/OneDrive/Documents/applimistral/album-panini/src/components/Match.jsx';
let c = fs.readFileSync(f, 'utf8');

// sous-onglets
const OLD_TABS = `className="flex-1 py-2 text-[11px] font-black pan-btn" style={mtab===t[0]?{background:t[0]==="ucl"?"#14357f":"#d21f2e",color:"#f4ead2"}:{background:"#2a2116",color:"#f4ead2"}}`;
const NEW_TABS = `className="flex-1 py-2 rounded-xl text-[11px] font-black transition-all active:scale-95" style={mtab===t[0]?{background:t[0]==="ucl"?"linear-gradient(90deg,#14357f,#2563eb)":"linear-gradient(90deg,#dc2626,#f59e0b)",color:"#fff",boxShadow:"0 0 16px "+(t[0]==="ucl"?"rgba(37,99,235,.5)":"rgba(245,158,11,.45)")}:{background:"rgba(255,255,255,.06)",color:"rgba(255,255,255,.65)",border:"1px solid rgba(255,255,255,.12)"}}`;
if (!c.includes(OLD_TABS)) { console.log('TABS INTROUVABLES'); process.exit(1); }
c = c.replace(OLD_TABS, NEW_TABS);

// hero
const OLD_HERO = `<div className="relative rounded-2xl overflow-hidden mb-3 p-4" style={{background:"#2a2116", border:"3px solid #f4ead2", outline:"2px solid #17120d", boxShadow:"5px 5px 0 rgba(0,0,0,.4)"}}>
        <div className="absolute inset-0" style={{background:"radial-gradient(circle at 85% -10%, rgba(232,176,33,.14), transparent 55%)"}}/>`;
const NEW_HERO = `<div className="relative rounded-2xl overflow-hidden mb-3 p-4" style={{background:"linear-gradient(135deg,#7f1d1d 0%,#312e81 55%,#1e1b4b 100%)",boxShadow:"0 10px 30px rgba(0,0,0,.45)"}}>
        <div className="absolute inset-0" style={{background:"radial-gradient(circle at 20% 10%, rgba(250,204,21,.22), transparent 45%)"}}/>`;
if (!c.includes(OLD_HERO)) { console.log('HERO INTROUVABLE'); process.exit(1); }
c = c.replace(OLD_HERO, NEW_HERO);

// carrière (pas de carrière)
const OLD_CAR = `<div className="rounded-2xl p-6 text-center" style={{background:"#2a2116", border:"3px solid #f4ead2", outline:"2px solid #17120d", boxShadow:"5px 5px 0 rgba(0,0,0,.4)"}}>`;
const NEW_CAR = `<div className="rounded-2xl p-6 text-center" style={{background:"linear-gradient(135deg,#7f1d1d,#312e81 55%,#1e1b4b)",boxShadow:"0 10px 30px rgba(0,0,0,.45)"}}>`;
if (!c.includes(OLD_CAR)) { console.log('CAR INTROUVABLE'); process.exit(1); }
c = c.replace(OLD_CAR, NEW_CAR);
c = c.replace(`<div className="text-2xl font-black" style={{color:"#f4ead2"}}>CARRIÈRE MANAGER</div>`, `<div className="text-2xl font-black text-white">CARRIÈRE MANAGER</div>`);
c = c.replace(`<div className="text-[13px] font-black mt-1" style={{color:"#e8b021"}}>PREMIER LEAGUE 2026/27</div>`, `<div className="text-[13px] font-black text-amber-300 mt-1">PREMIER LEAGUE 2026/27</div>`);

// résultat
const OLD_RES = `<div className="rounded-2xl p-5 mb-3 text-center" style={{background:res.userWin?"#1e7a3c":(res.gm===res.go?"#2a2116":"#a11422"), border:"3px solid #f4ead2", outline:"2px solid #17120d", boxShadow:"5px 5px 0 rgba(0,0,0,.4)"}}>
          <div className="text-[11px] font-black tracking-widest" style={{color:"rgba(244,234,210,.8)"}}>{res.label}</div>
          <div className="text-4xl font-black my-1" style={{color:"#f4ead2"}}>{res.gm} – {res.go}{res.pens?<span className="text-base" style={{color:"rgba(244,234,210,.8)"}}> (tab)</span>:""}</div>
          <div className="text-[12px] font-bold" style={{color:"#f4ead2"}}>{res.userWin?"VICTOIRE !":res.gm===res.go?(res.pens==="W"?"Qualifié aux tirs au but !":"Match nul"):"Défaite"}{res.isCup&&!res.userWin?" · ÉLIMINÉ DE LA COUPE":""}</div>
          <div className="mt-2 inline-block px-4 py-1 rounded-full text-[12px] font-black pan-btn" style={{background:"#e8b021", color:"#17120d"}}>+{res.rw} 💰</div>`;
const NEW_RES = `<div className="rounded-2xl p-5 mb-3 text-center" style={{background:res.userWin?"linear-gradient(135deg,#065f46,#059669)":(res.gm===res.go?"linear-gradient(135deg,#334155,#64748b)":"linear-gradient(135deg,#7f1d1d,#b91c1c)"),boxShadow:"0 10px 26px rgba(0,0,0,.45)"}}>
          <div className="text-[11px] font-black text-white/80 tracking-widest">{res.label}</div>
          <div className="text-4xl font-black text-white my-1">{res.gm} – {res.go}{res.pens?<span className="text-base text-white/80"> (tab)</span>:""}</div>
          <div className="text-[12px] font-bold text-white/90">{res.userWin?"VICTOIRE !":res.gm===res.go?(res.pens==="W"?"Qualifié aux tirs au but !":"Match nul"):"Défaite"}{res.isCup&&!res.userWin?" · ÉLIMINÉ DE LA COUPE":""}</div>
          <div className="mt-2 inline-block px-4 py-1 rounded-full text-[12px] font-black" style={{background:"rgba(0,0,0,.35)", color:"#fbbf24"}}>+{res.rw} 💰</div>`;
if (!c.includes(OLD_RES)) { console.log('RESULTAT INTROUVABLE'); process.exit(1); }
c = c.replace(OLD_RES, NEW_RES);

// banniere ballon d'or : harmoniser (déjà dorée, garder)

fs.writeFileSync(f, c);
console.log('Match.jsx : premium OK');
