// components/Shop — extrait du mono-fichier App.jsx (refacto module), code inchangé
import React from "react";
import { R } from "../lib/rng.js";
import { out } from "../audio/audio.js";

export function Coin({ s }){ const z=s||16; return (<span style={{display:"inline-block",width:z+"px",height:z+"px",borderRadius:"50%",background:"radial-gradient(circle at 35% 30%,#fde68a,#f59e0b 55%,#b45309)",border:"1.5px solid #92400e",boxShadow:"inset 0 -2px 3px rgba(0,0,0,.4),0 2px 4px rgba(0,0,0,.4)",verticalAlign:"-3px"}}/>); }
export function PackArt({ kind, size }){
  const st={
    bronze:{body:"linear-gradient(160deg,#b0723a 0%,#7c4a1e 48%,#59331a 100%)",foil:"linear-gradient(90deg,#ecc79c,#f8e0c0,#c98f57)",emb:"●",label:"BRONZE"},
    argent:{body:"linear-gradient(160deg,#d7dee7 0%,#94a3b8 48%,#5b6b7d 100%)",foil:"linear-gradient(90deg,#f4f7fa,#ffffff,#c3ceda)",emb:"◆",label:"ARGENT"},
    or:{body:"linear-gradient(160deg,#fcd34d 0%,#d97706 48%,#8a4a0a 100%)",foil:"linear-gradient(90deg,#fff6d8,#fde68a,#f0a13a)",emb:"★",label:"OR"},
    icone:{body:"linear-gradient(160deg,#a78bfa 0%,#6d28d9 48%,#35106b 100%)",foil:"linear-gradient(90deg,#efeafd,#c4b5fd,#7a3ff0)",emb:"♛",label:"ICÔNE"},
  }[kind];
  const s=size||100;
  return (
    <div style={{position:"relative",width:s+"px",height:Math.round(s*1.32)+"px",filter:"drop-shadow(0 9px 16px rgba(0,0,0,.55))",animation:"shopfloat 3.4s ease-in-out infinite"}}>
      <div style={{position:"absolute",inset:0,borderRadius:Math.round(s*0.13)+"px",background:st.body,border:"2px solid rgba(255,255,255,.3)",overflow:"hidden",boxShadow:"inset 0 -14px 26px rgba(0,0,0,.4),inset 0 10px 18px rgba(255,255,255,.25)"}}>
        <div style={{position:"absolute",top:0,left:0,right:0,height:"17%",background:st.foil,borderBottom:"2px solid rgba(0,0,0,.22)"}}/>
        <div style={{position:"absolute",top:"21%",left:0,right:0,textAlign:"center",fontSize:Math.round(s*0.34)+"px",lineHeight:1,filter:"drop-shadow(0 3px 5px rgba(0,0,0,.5))"}}>{st.emb}</div>
        <div style={{position:"absolute",bottom:"26%",left:"50%",transform:"translateX(-50%)",fontSize:Math.round(s*0.1)+"px",fontWeight:900,letterSpacing:"3px",color:"rgba(255,255,255,.95)",textShadow:"0 1px 3px rgba(0,0,0,.7)"}}>{st.label}</div>
        <div style={{position:"absolute",bottom:"9%",left:"50%",transform:"translateX(-50%)",fontSize:Math.round(s*0.07)+"px",fontWeight:900,letterSpacing:"2px",color:"rgba(255,255,255,.55)"}}>PANINI</div>
        <div style={{position:"absolute",top:0,bottom:0,width:"30%",left:"-70%",background:"linear-gradient(100deg,transparent,rgba(255,255,255,.5),transparent)",animation:"shopshine 3.6s ease-in-out infinite"}}/>
      </div>
    </div>
  );
}
export function ShopBuy({ k, coins, onBuy }){
  const ok=coins>=k.price;
  const pct=Math.min(100,Math.round(coins/k.price*100));
  return (
    <button onClick={()=>onBuy(k)} disabled={!ok} className={"relative w-full rounded-xl font-black text-sm transition-all "+(ok?"active:scale-95 hover:brightness-110":"cursor-not-allowed")} style={ok?{background:"linear-gradient(90deg,#f59e0b,#fcd34d)",color:"#442803",padding:"10px 8px",boxShadow:"0 6px 18px rgba(251,191,36,.35),inset 0 1px 0 rgba(255,255,255,.6)"}:{background:"rgba(255,255,255,.08)",color:"rgba(255,255,255,.55)",padding:"8px 8px 10px",border:"1px solid rgba(255,255,255,.12)"}}>
      <span>{ok? "ACHETER · "+k.price.toLocaleString("fr-FR")+" " : "IL TE MANQUE "+(k.price-coins).toLocaleString("fr-FR")+" "}<Coin s={14}/></span>
      {!ok&&<span className="block mt-1.5 mx-auto rounded-full overflow-hidden" style={{width:"82%",height:"4px",background:"rgba(255,255,255,.15)"}}><span className="block rounded-full" style={{width:pct+"%",height:"100%",background:"linear-gradient(90deg,#818cf8,#fbbf24)"}}/></span>}
    </button>
  );
}
export function ShopView({ eco, onBuy }){
  const coins=eco.coins||0;
  const ic={id:"icone",nom:"PACK ICÔNE",price:20000,n:"6 à 10 joueurs",odds:"en moyenne ~2 BRONZE · ~3 ARGENT · ~2 OR · ~1 au-dessus de 89 — mais chaque pack est unique"};
  const packs=[
    {id:"bronze",nom:"PACK BRONZE",price:1000,n:"3 joueurs",odds:"BRONZE 93,2% · ARGENT 6,5% · OR 0,3%",tag:"POUR DÉMARRER"},
    {id:"argent",nom:"PACK ARGENT",price:2500,n:"4 joueurs",odds:"BRONZE 7% · ARGENT 87,6% · OR 5,2% · ICÔNE 0,1%",tag:"ÉTAPE SUIVANTE"},
    {id:"or",nom:"PACK OR",price:5000,n:"5 joueurs",odds:"ARGENT 13% · OR 81,6% · ICÔNE 4,9%",tag:"POPULAIRE"},
  ];
  return (
    <div className="w-full mx-auto p-4 pb-24">
      <style>{`@keyframes shopfloat{0%,100%{transform:translateY(0) rotate(-1deg)}50%{transform:translateY(-7px) rotate(1deg)}}
@keyframes shopshine{0%{left:-70%}45%{left:135%}100%{left:135%}}
@keyframes shopglow{0%,100%{box-shadow:0 0 24px rgba(139,92,246,.35)}50%{box-shadow:0 0 52px rgba(139,92,246,.75)}}
@keyframes shoprib{0%,100%{opacity:.85}50%{opacity:1}}`}</style>
      <div className="relative rounded-2xl overflow-hidden mb-4" style={{background:"linear-gradient(135deg,#1e1b4b 0%,#312e81 55%,#1f2937 100%)",boxShadow:"0 12px 34px rgba(0,0,0,.5)"}}>
        <div className="absolute inset-0" style={{background:"radial-gradient(circle at 85% 12%,rgba(251,191,36,.28),transparent 42%),radial-gradient(circle at 10% 90%,rgba(139,92,246,.22),transparent 45%)"}}/>
        <div className="relative flex items-center gap-3 p-4">
          <Coin s={40}/>
          <div className="flex-1">
            <div className="text-lg font-black tracking-wider" style={{background:"linear-gradient(90deg,#fde68a,#f59e0b,#fbbf24,#fde68a)",WebkitBackgroundClip:"text",color:"transparent",textShadow:"0 0 24px rgba(245,158,11,.35)"}}>BOUTIQUE FC GAB</div>
            <div className="text-[11px] font-bold text-white/75">Crédits gagnés en  CARRIÈRE : victoires, nuls, coupes, primes de classement</div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-black text-amber-300 flex items-center gap-2 justify-end"><Coin s={22}/>{coins.toLocaleString("fr-FR")}</div>
            <div className="text-[9px] font-black tracking-widest text-white/60">TES CRÉDITS</div>
          </div>
        </div>
      </div>
      <div className="relative rounded-2xl overflow-hidden mb-4" style={{background:"linear-gradient(140deg,#2e1065 0%,#4c1d95 50%,#1e1b4b 100%)",border:"1.5px solid rgba(167,139,250,.5)",animation:"shopglow 3s ease-in-out infinite"}}>
        <span className="fut-sheen"/>
        <div className="absolute inset-0" style={{background:"radial-gradient(circle at 78% 25%,rgba(196,181,253,.3),transparent 45%)"}}/>
        <div className="absolute top-3 -left-1 px-3 py-1 rounded-r-full text-[10px] font-black text-white" style={{background:"linear-gradient(90deg,#7c3aed,#c4b5fd)",animation:"shoprib 1.6s infinite"}}> EN VEDETTE</div>
        <div className="relative p-4 flex flex-col sm:flex-row items-center gap-4">
          <PackArt kind="icone" size={104}/>
          <div className="flex-1 text-center sm:text-left">
            <div className="font-black text-white text-xl" style={{textShadow:"0 2px 6px rgba(0,0,0,.5)"}}>{ic.nom}</div>
            <div className="text-[12px] font-bold text-white/85">{ic.n} tirés parmi tous les joueurs non débloqués</div>
            <div className="mt-2 text-[11px] font-bold text-purple-200/90 leading-snug">Répartition : {ic.odds}</div>
          </div>
          <div className="w-full sm:w-48"><ShopBuy k={ic} coins={coins} onBuy={onBuy}/></div>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {packs.map(k=>{ return (
          <div key={k.id} className="relative rounded-2xl overflow-hidden p-4 transition-transform duration-200 hover:-translate-y-1" style={{background:"linear-gradient(160deg,rgba(255,255,255,.09),rgba(255,255,255,.03))",border:"1px solid rgba(255,255,255,.14)",boxShadow:"0 8px 24px rgba(0,0,0,.4)"}}>
            <span className="fut-sheen"/>
            <div className="absolute top-3 right-3 text-[8.5px] font-black tracking-wider px-2 py-0.5 rounded-full text-white/90 bg-white/[.14]">{k.tag}</div>
            <div className="flex flex-col items-center pt-2">
              <PackArt kind={k.id} size={78}/>
              <div className="mt-3 font-black text-white text-base">{k.nom}</div>
              <div className="text-[11px] font-bold text-white/75">{k.n} · parmi les non-débloqués</div>
              <div className="mt-1.5 text-[10px] font-bold text-white/55 text-center leading-snug">Cotes : {k.odds}</div>
              <div className="w-full mt-3"><ShopBuy k={k} coins={coins} onBuy={onBuy}/></div>
            </div>
          </div>
        );})}
      </div>
      <div className="text-center text-[11px] text-white/40 mt-4">Chaque achat ouvre la grande animation d'ouverture  (rareté, walkout pour les grosses cartes) · Les cartes rejoignent directement ton album.</div>
    </div>
  );
}