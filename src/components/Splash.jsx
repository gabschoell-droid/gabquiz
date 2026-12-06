// components/Splash — écran d'accueil : stade de nuit animé (projecteurs, tribunes, titre doré)
import { actx, tone } from "../audio/audio.js";

const STARS = Array.from({length:46},(_,i)=>({left:(i*37+3)%100, top:(i*13)%40, d:(i%7)*0.45, s:i%3===0?2.4:1.6}));
const CROWD = Array.from({length:72},(_,i)=>({left:(i*17+5)%100, row:i%3, d:(i%9)*0.35}));
const EMBERS = Array.from({length:14},(_,i)=>({left:(i*11+2)%100, d:(i%5)*0.6, s:i%4===0?11:8}));
const TITLE = "ALBUM PANINI".split("");

export function SplashScreen({ onEnter }){
  function enter(){
    try{ actx(); tone(523,0,.4,"sawtooth",.12); tone(659,.1,.45,"sine",.1); tone(784,.2,.6,"triangle",.09); tone(1046,.32,.7,"sine",.07); tone(1318,.45,.8,"sine",.05); }catch(e){}
    onEnter();
  }
  const mast=(side)=>(
    <div className="absolute" style={side==="l"?{left:"7%",top:"4%"}:{right:"7%",top:"4%"}}>
      <div style={{position:"absolute",left:side==="l"?18:18,top:64,width:8,height:"34vh",background:"linear-gradient(180deg,#334155,#1e293b)",borderRadius:4,boxShadow:"0 0 12px rgba(0,0,0,.6)"}}/>
      <div style={{position:"relative",left:-28,width:82,height:40,borderRadius:10,background:"linear-gradient(180deg,#475569,#334155)",border:"2px solid #1e293b",boxShadow:"0 0 30px rgba(251,191,36,.35)",display:"flex",alignItems:"center",justifyContent:"center",gap:5}}>
        {[0,1,2].map(k=>(<span key={k} style={{width:14,height:14,borderRadius:3,background:"radial-gradient(circle at 40% 35%,#fff,#fde68a 60%,#f59e0b)",boxShadow:"0 0 14px #fde68a",animation:"spFlare 2.2s ease-in-out "+(k*0.3)+"s infinite"}}/>))}
      </div>
      <div style={{position:"absolute",top:36,left:-150,width:230,height:"70vh",background:"linear-gradient(180deg,rgba(251,191,36,.16),rgba(251,191,36,.05) 55%,transparent 80%)",clipPath:side==="l"?"polygon(78% 0,100% 0,55% 100%,0 100%)":"polygon(0 0,22% 0,100% 100%,45% 100%)",filter:"blur(4px)",transformOrigin:side==="l"?"top right":"top left",animation:(side==="l"?"spBeamL":"spBeamR")+" 6.5s ease-in-out infinite",pointerEvents:"none"}}/>
    </div>
  );
  return (
    <div className="fixed inset-0 z-[80] flex flex-col items-center justify-center cursor-pointer overflow-hidden select-none" style={{background:"linear-gradient(180deg,#020617 0%,#0b1229 42%,#0a1526 68%,#111827 100%)"}} onClick={enter}>
      <style>{`@keyframes spTwinkle{0%,100%{opacity:.15;transform:scale(.8)}50%{opacity:.9;transform:scale(1.15)}}
@keyframes spFlare{0%,100%{box-shadow:0 0 10px #fde68a}50%{box-shadow:0 0 26px #fff,0 0 40px #fde68a}}
@keyframes spBeamL{0%,100%{transform:rotate(0)}50%{transform:rotate(14deg)}}
@keyframes spBeamR{0%,100%{transform:rotate(0)}50%{transform:rotate(-14deg)}}
@keyframes spCrowd{0%,100%{opacity:.35}50%{opacity:.95}}
@keyframes spBounce{0%,100%{transform:translateY(0) scale(1)}45%{transform:translateY(-34px) scale(1.04)}60%{transform:translateY(-34px) scale(1.04)}}
@keyframes spShadow{0%,100%{transform:scale(1);opacity:.45}45%,60%{transform:scale(.55);opacity:.15}}
@keyframes spPop{0%{transform:translateY(26px) scale(.5);opacity:0}60%{transform:translateY(-5px) scale(1.06)}100%{transform:translateY(0) scale(1);opacity:1}}
@keyframes spShine{0%{background-position:-160% 0}100%{background-position:260% 0}}
@keyframes spPulse{0%,100%{opacity:.55}50%{opacity:1}}
@keyframes spEmber{0%{transform:translateY(0);opacity:.8}100%{transform:translateY(-60vh);opacity:0}}`}</style>
      {/* CIEL ÉTOILÉ */}
      {STARS.map((s,i)=>(<span key={i} className="absolute rounded-full" style={{left:s.left+"%",top:s.top+"%",width:s.s,height:s.s,background:"#fff",animation:"spTwinkle 2.6s ease-in-out "+s.d+"s infinite"}}/>))}
      <div className="absolute" style={{left:"-10%",top:"-18%",width:"60%",height:"50%",background:"radial-gradient(ellipse,rgba(129,140,248,.14),transparent 70%)",filter:"blur(10px)"}}/>
      <div className="absolute" style={{right:"-8%",top:"-12%",width:"50%",height:"45%",background:"radial-gradient(ellipse,rgba(56,189,248,.10),transparent 70%)",filter:"blur(10px)"}}/>
      {/* PROJECTEURS */}
      {mast("l")}
      {mast("r")}
      {/* TRIBUNES */}
      <div className="absolute inset-x-0" style={{bottom:"0",height:"32%",background:"linear-gradient(180deg,#1e293b 0%,#0f172a 70%,#111827 100%)",clipPath:"polygon(0 22%,6% 0,94% 0,100% 22%,100% 100%,0 100%)"}}>
        {CROWD.map((c,i)=>(<span key={i} className="absolute rounded-full" style={{left:c.left+"%",bottom:(10+c.row*7)+"%",width:4,height:4,background:c.row===0?"#fbbf24":(c.row===1?"#38bdf8":"#a3e635"),animation:"spCrowd 1.9s ease-in-out "+c.d+"s infinite"}}/>))}
      </div>
      {/* ÉTINCELLES MONTANTES */}
      {EMBERS.map((e,i)=>(<span key={i} className="absolute" style={{left:e.left+"%",bottom:"8%",fontSize:e.s,color:"#fde68a",textShadow:"0 0 8px rgba(251,191,36,.8)",animation:"spEmber 3.2s linear "+e.d+"s infinite"}}>★</span>))}
      {/* CONTENU */}
      <div className="relative text-center px-4" style={{zIndex:5}}>
        <div className="text-[10px] font-black tracking-[.5em] text-white/45 mb-3">SAISON 2026/27 · 6 CHAMPIONNATS · 1950 JOUEURS</div>
        <div className="flex justify-center flex-wrap">
          {TITLE.map((ch,i)=>(
            <span key={i} className="text-4xl sm:text-6xl font-black tracking-wider leading-none" style={{background:"linear-gradient(110deg,#fde68a 20%,#fff 38%,#fde68a 52%,#f59e0b 75%)",backgroundSize:"220% 100%",WebkitBackgroundClip:"text",color:"transparent",animation:"spPop .7s cubic-bezier(.2,.9,.3,1.3) "+(i*0.055)+"s both, spShine 3.4s linear infinite",textShadow:"0 0 30px rgba(251,191,36,.25)"}}>{ch===" "?"\u00A0":ch}</span>
          ))}
        </div>
        <div className="text-lg sm:text-2xl font-black tracking-[.4em] text-white/90 mt-3" style={{textShadow:"0 0 18px rgba(255,255,255,.25)"}}>PACK DU BOSS</div>
        {/* BALLON */}
        <div className="relative mx-auto mt-7" style={{width:120,height:56}}>
          <span className="absolute" style={{left:"calc(50% - 42px)",bottom:0,width:84,height:12,background:"radial-gradient(ellipse,rgba(0,0,0,.6),transparent 70%)",animation:"spShadow .9s ease-in-out infinite"}}/>
          <span className="absolute" style={{left:"calc(50% - 13px)",top:2,width:26,height:26,borderRadius:"50%",background:"radial-gradient(circle at 36% 30%,#fff 25%,#e2e8f0 60%,#94a3b8)",boxShadow:"0 4px 10px rgba(0,0,0,.5), inset -3px -4px 6px rgba(0,0,0,.25)",animation:"spBounce .9s ease-in-out infinite"}}/>
        </div>
        <button className="mt-6 px-8 py-3 rounded-full text-base font-black" style={{background:"linear-gradient(90deg,#dc2626,#f59e0b,#fbbf24)",color:"#fff",boxShadow:"0 0 34px rgba(245,158,11,.55), inset 0 1px 0 rgba(255,255,255,.5)",animation:"spPulse 1.5s ease-in-out infinite"}}>ENTRER DANS LE STADE</button>
      </div>
    </div>
  );
}
