import { useState, useEffect, useRef } from "react";
import { CLUBS, LEAGUES } from "./data/clubs.js";
import { parseSquad, playerById } from "./data/players.js";
import { Bdg, ClubModal } from "./components/Faces.jsx";
import { PackOverlay } from "./components/Pack.jsx";
import { out, preloadAudio, setMuted, setMasterVol } from "./audio/audio.js";
import { CompoView, FORMATIONS, loadXIRaw } from "./components/Compo.jsx";
import { drawShopPack, grantUclMid, mkTrs, newCareer } from "./game/engine.js";
import { MatchView } from "./components/Match.jsx";
import { ShopView, Coin } from "./components/Shop.jsx";
import { HallOfFameView } from "./components/HallOfFame.jsx";
import { SplashScreen } from "./components/Splash.jsx";
import { FilterBtn } from "./components/FilterBtn.jsx";
import { PrizeWheel } from "./components/Wheel.jsx";
import { SettingsView } from "./components/Settings.jsx";
import { StadiumModal, StadiumMiniIcon } from "./components/Stadium.jsx";
import { T } from "./lib/i18n.js";

const COLLECTED = ["bol-16","hac-0","cag-8","ray-17","cov-5","tfc-1","mi-18","bay-12","lev-18","bre-1","m05-19","esp-3","eve-19","par-0","rbl-15","sb29-16","sb29-18","lev2-19","lem-18","lev2-9","bar-1","com-3","cov-17","mal-3","s04-12","nfo-18","fro-5","lem-4","juv-10","ico-29","juv-2","lem-2","gen-0","rma-8"];
const LAST_PACK = ["vfb-2","fio-7","gen-12","bha-16"];
const PACK_OPENED = false;


export default function App(){
  const PACK_SIG = LAST_PACK.join(",");
  const [filter, setFilter] = useState("ALL");
  const [sort, setSort] = useState("lg");
  const [openClub, setOpenClub] = useState(null);
  const [packOpen, setPackOpen] = useState(()=>{ if(PACK_OPENED) return true; try{ return localStorage.getItem("paniniPackSig")===PACK_SIG; }catch(e){ return false; } });
  const [showOverlay, setShowOverlay] = useState(false);
  const [view, setView] = useState("album");
  useEffect(()=>{ try{ preloadAudio(); }catch(e){} },[]);
  const [mtab, setMtab] = useState("pl");
  const [exp, setExp] = useState(false);
  /* =====  PARAMÈTRES ===== */
  const [setOpen, setSetOpen] = useState(false);
  const [stadOpen, setStadOpen] = useState(false);
  const [muted, setMutedS] = useState(()=>{ try{ return localStorage.getItem("paniniMuted")==="1"; }catch(e){ return false; } });
  const [glideSlow, setGlideSlow] = useState(()=>{ try{ return localStorage.getItem("paniniGlide")!=="fast"; }catch(e){ return true; } });
  const [matchSlow, setMatchSlow] = useState(()=>{ try{ return localStorage.getItem("paniniMatchSpeed")==="slow"; }catch(e){ return false; } });
  const [diff, setDiff] = useState(()=>{ try{ const v=parseInt(localStorage.getItem("paniniDiff")||"0",10); return isNaN(v)?0:Math.max(-1,Math.min(2,v)); }catch(e){ return 0; } });
  const [langV, setLangV] = useState(()=>{ try{ return localStorage.getItem("paniniLang")==="en"?"en":"fr"; }catch(e){ return "fr"; } });
  const [theme, setTheme] = useState(()=>{ try{ const t=localStorage.getItem("paniniTheme"); return ["nuit","ocean","foret","soleil"].indexOf(t)>=0?t:"nuit"; }catch(e){ return "nuit"; } });
  const [quiz, setQuiz] = useState(()=>{ try{ const q=localStorage.getItem("paniniQuiz"); return ["beaucoup","normal","rare","jamais"].indexOf(q)>=0?q:"normal"; }catch(e){ return "normal"; } });
  const [hideStr, setHideStr] = useState(()=>{ try{ return localStorage.getItem("paniniHideStr")==="1"; }catch(e){ return false; } });
  const [vol, setVol] = useState(()=>{ try{ const v=localStorage.getItem("paniniVol"); return ["faible","normal","fort"].indexOf(v)>=0?v:"normal"; }catch(e){ return "normal"; } });
  const [confOn, setConfOn] = useState(()=>{ try{ return localStorage.getItem("paniniConfetti")!=="0"; }catch(e){ return true; } });
  const [homeAdv, setHomeAdv] = useState(()=>{ try{ const h=localStorage.getItem("paniniHomeAdv"); return ["aucun","normal","fort"].indexOf(h)>=0?h:"normal"; }catch(e){ return "normal"; } });
  const [gridCompact, setGridCompact] = useState(()=>{ try{ return localStorage.getItem("paniniGrid")==="compact"; }catch(e){ return false; } });
  const [anthem, setAnthem] = useState(()=>{ try{ const a=localStorage.getItem("paniniAnthem"); return (!a||a==="aucun")?"boss":a; }catch(e){ return "boss"; } });
  const [splashOn, setSplashOn] = useState(()=>{ try{ return localStorage.getItem("paniniNoSplash")!=="1"; }catch(e){ return true; } });
  const setSplashP = (v)=>{ try{ localStorage.setItem("paniniNoSplash",v?"0":"1"); }catch(e){} setSplashOn(v); };
  const setLangP = (v)=>{ try{ localStorage.setItem("paniniLang",v); }catch(e){} setLangV(v); };
  const setThemeP = (v)=>{ try{ localStorage.setItem("paniniTheme",v); }catch(e){} setTheme(v); };
  const setQuizP = (v)=>{ try{ localStorage.setItem("paniniQuiz",v); }catch(e){} setQuiz(v); };
  const setHideStrP = (v)=>{ try{ localStorage.setItem("paniniHideStr",v?"1":"0"); }catch(e){} setHideStr(v); };
  useEffect(()=>{ try{ setMuted(muted); localStorage.setItem("paniniMuted",muted?"1":"0"); }catch(e){} },[muted]);
  useEffect(()=>{ try{ localStorage.setItem("paniniGlide",glideSlow?"slow":"fast"); }catch(e){} },[glideSlow]);
  useEffect(()=>{ try{ localStorage.setItem("paniniMatchSpeed",matchSlow?"slow":"normal"); }catch(e){} },[matchSlow]);
  useEffect(()=>{ try{ localStorage.setItem("paniniDiff",String(diff)); }catch(e){} },[diff]);
  useEffect(()=>{ try{ localStorage.setItem("paniniLang",langV); }catch(e){} },[langV]);
  useEffect(()=>{ try{ localStorage.setItem("paniniTheme",theme); }catch(e){} },[theme]);
  useEffect(()=>{ try{ localStorage.setItem("paniniQuiz",quiz); }catch(e){} },[quiz]);
  useEffect(()=>{ try{ localStorage.setItem("paniniHideStr",hideStr?"1":"0"); }catch(e){} },[hideStr]);
  useEffect(()=>{ try{ setMasterVol(vol==="faible"?0.5:(vol==="fort"?1.5:1)); localStorage.setItem("paniniVol",vol); }catch(e){} },[vol]);
  useEffect(()=>{ try{ localStorage.setItem("paniniConfetti",confOn?"1":"0"); }catch(e){} },[confOn]);
  useEffect(()=>{ try{ localStorage.setItem("paniniHomeAdv",homeAdv); }catch(e){} },[homeAdv]);
  useEffect(()=>{ try{ localStorage.setItem("paniniGrid",gridCompact?"compact":"normal"); }catch(e){} },[gridCompact]);
  useEffect(()=>{ try{ localStorage.setItem("paniniAnthem",anthem); }catch(e){} },[anthem]);
  useEffect(()=>{ try{ const B={nuit:"",ocean:"linear-gradient(180deg,#0c1a3c,#123a6b 60%,#0e2a52)",foret:"linear-gradient(180deg,#052e16,#0a3d1e 60%,#04140b)",soleil:"linear-gradient(180deg,#3b0764,#7c2d12 60%,#1e1b4b)"}; document.body.style.background=(B[theme]||""); document.body.style.backgroundAttachment="fixed"; }catch(e){} },[theme]);
  const taRef = useRef(null);
  const dumpSave = ()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.indexOf("panini")===0)o[k]=localStorage.getItem(k);}return JSON.stringify(o);};
  const total = 1950;
  const EXTRA_KEY = "paniniExtra_v1";
  const [extra, setExtra] = useState(()=>{ try{ const v=JSON.parse(localStorage.getItem(EXTRA_KEY)||"[]"); return Array.isArray(v)?v:[]; }catch(e){ return []; } });
function validCareer(c){ try{ if(!c||!c.fixtures||!c.cal||!c.table||!c.cups||!Array.isArray(c.fixtures)) return false; const ids=new Set(CLUBS.map(x=>x.id)); const pc={};
 if(c.fixtures[0]&&Array.isArray(c.fixtures[0])){ var km=c.fixtures[0].length; } if(!km||km<8) return false;
 if(c.fixtures.length!==4*km-2) return false;
 for(const md of c.fixtures){ if(!Array.isArray(md)||md.length!==km) return false; const seen=new Set();
  for(const p of md){ if(!Array.isArray(p)||p.length!==2) return false; if(p[0]!=="boss"&&!ids.has(p[0])) return false; if(p[1]!=="boss"&&!ids.has(p[1])) return false; if(p[0]===p[1]) return false; if(seen.has(p[0])||seen.has(p[1])) return false; seen.add(p[0]); seen.add(p[1]); const k=p[0]<p[1]?p[0]+"|"+p[1]:p[1]+"|"+p[0]; pc[k]=(pc[k]||0)+1; }
  if(seen.size!==2*km) return false; }
 for(const k in pc){ if(pc[k]!==2) return false; }
 const ps=Object.values(c.table).map(e=>e&&e.p); if(ps.length!==2*km||ps.some(p=>typeof p!=="number")||Math.max.apply(null,ps)!==Math.min.apply(null,ps)) return false;
 return true; }catch(e){ return false; } }
  const ECO_KEY = "paniniEco_v1";
  const [eco, setEco] = useState(()=>{ try{ const s=localStorage.getItem(ECO_KEY); if(s){ const o=JSON.parse(s); if(o && typeof o.coins==="number"){ if(o.career && !validCareer(o.career)) o.career=null;
        if(o.career&&o.career.cups&&o.career.cups.ucl&&o.career.cups.ucl.stage==="group"){o.career.cups.ucl=null;o.career.cal=o.career.cal.filter(m=>m.comp!=="ucl");}
        if(o.career&&o.career.cups&&o.career.cups.ucl&&!o.career.cups.ucl.comp)o.career.cups.ucl.comp="ucl";
        if(o.career&&o.career.cups&&!o.career.cups.ucl&&!localStorage.getItem("paniniUclGrant_v1")){try{if(grantUclMid(o.career))localStorage.setItem("paniniUclGrant_v1","1");}catch(e){}}
        if(o.career&&o.career.cups&&o.career.cups.ucl&&o.career.cups.ucl.stage==="league"&&o.career.cups.ucl.md===0&&!(o.career.cups.ucl.gHistory||[]).length&&!localStorage.getItem("paniniUclReal_v1")){localStorage.setItem("paniniUclReal_v1","1");try{const rt=newCareer("ucl");o.career.cups.ucl=rt.cups.ucl;}catch(e){}}
        if(o.career&&o.career.cups&&o.career.cups.ucl&&o.career.cups.ucl.stage==="league"&&o.career.cups.ucl.md===0&&!localStorage.getItem("paniniDrawShow_v1")){localStorage.setItem("paniniDrawShow_v1","1");o.career.cups.ucl.drawSeen=false;}
        if(o.career&&o.career.cups&&o.career.cups.ucl&&o.career.cups.ucl.stage==="league"&&o.career.cups.ucl.md===0&&!(o.career.cups.ucl.gHistory||[]).length&&!localStorage.getItem("paniniUclPot_v1")){localStorage.setItem("paniniUclPot_v1","1");try{const rt=newCareer("ucl");o.career.cups.ucl=rt.cups.ucl;}catch(e){}}
        if(o.career&&o.career.cups&&o.career.cups.ucl&&o.career.cups.ucl.stage==="league"&&!localStorage.getItem("paniniDrawShow_v2")){localStorage.setItem("paniniDrawShow_v2","1");o.career.cups.ucl.drawSeen=false;}
        if(o.career&&!o.career.tr&&!localStorage.getItem("paniniTr_v1")){try{localStorage.setItem("paniniTr_v1","1");o.career.tr=mkTrs(o.career.lg);}catch(e){}}
    try{
      if(!localStorage.getItem("paniniFix_phantom_v1")){
        localStorage.setItem("paniniFix_phantom_v1","1");
        const d=new Date();const td=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
        if(o.plays&&o.plays.d===td&&o.plays.n>0)o.plays.n=o.plays.n-1;
      }
    }catch(e2){}
    try{
      if(!localStorage.getItem("paniniFix_refund_v1")){
        localStorage.setItem("paniniFix_refund_v1","1");
        o.coins=(o.coins||0)+1000;
      }
    }catch(e3){}
    try{
      if(!localStorage.getItem("paniniFixGk_v1")){        localStorage.setItem("paniniFixGk_v1","1");
        if(o.cs&&o.cs["Gardien"]){
          const stx=loadXIRaw();let kn=null;(FORMATIONS[stx.form]||FORMATIONS["4-3-3"]).forEach((s,i)=>{if(s.p==="G"&&stx.slots[i]){const p=playerById(stx.slots[i]);if(p)kn=p.name;}});
          if(kn){const cs2={...o.cs};cs2[kn]=(cs2[kn]||0)+cs2["Gardien"];delete cs2["Gardien"];o.cs=cs2;}
        }
      }
    }catch(e4){}
    try{
      if(!localStorage.getItem("paniniFixH2H_v1")){
        localStorage.setItem("paniniFixH2H_v1","1");
        if(!o.h2h&&o.career&&Array.isArray(o.career.log)){
          const m={};o.career.log.forEach(l=>{ if(!l||!l.opp)return; if(!m[l.opp])m[l.opp]={w:0,d:0,l:0}; const w=l.r==="W"||(l.r==="D"&&l.pens==="W"); if(w)m[l.opp].w++; else if(l.r==="D")m[l.opp].d++; else m[l.opp].l++; });
          o.h2h=m;
        }
      }
    }catch(e5){}
    try{
      if(!localStorage.getItem("paniniStandReset_v12")){
        localStorage.setItem("paniniStandReset_v12","1");
        if(o.ext&&o.ext.stands) o.ext={...o.ext,stands:{}};
      }
    }catch(e6){}
    try{
      if(!localStorage.getItem("paniniStandReset_v13")){
        localStorage.setItem("paniniStandReset_v13","1");
        if(o.ext&&o.ext.stands) o.ext={...o.ext,stands:{}};
      }
    }catch(e7){}
    try{
      if(!localStorage.getItem("paniniStandReset_v14")){
        localStorage.setItem("paniniStandReset_v14","1");
        if(o.ext&&o.ext.stands) o.ext={...o.ext,stands:{}};
      }
    }catch(e8){}
    try{
      if(!localStorage.getItem("paniniStandReset_v15")){
        localStorage.setItem("paniniStandReset_v15","1");
        if(o.ext&&o.ext.stands) o.ext={...o.ext,stands:{}};
      }
    }catch(e9){}
    try{
      if(!localStorage.getItem("paniniStandReset_v16")){
        localStorage.setItem("paniniStandReset_v16","1");
        if(o.ext&&o.ext.stands) o.ext={...o.ext,stands:{}};
      }
    }catch(e10){}
    try{
      if(!localStorage.getItem("paniniStandReset_v17")){
        localStorage.setItem("paniniStandReset_v17","1");
        if(o.ext&&o.ext.stands) o.ext={...o.ext,stands:{}};
      }
    }catch(e11){}
    try{
      if(!localStorage.getItem("paniniStandReset_v18")){
        localStorage.setItem("paniniStandReset_v18","1");
        if(o.ext&&o.ext.stands) o.ext={...o.ext,stands:{}};
      }
    }catch(e12){}
    try{
      if(!localStorage.getItem("paniniStandReset_v19")){
        localStorage.setItem("paniniStandReset_v19","1");
        if(o.ext&&o.ext.stands) o.ext={...o.ext,stands:{}};
      }
    }catch(e13){}
    try{
      if(!localStorage.getItem("paniniStandReset_v20")){
        localStorage.setItem("paniniStandReset_v20","1");
        if(o.ext&&o.ext.stands) o.ext={...o.ext,stands:{}};
      }
    }catch(e14){}
    try{
      if(!localStorage.getItem("paniniStandReset_v21")){
        localStorage.setItem("paniniStandReset_v21","1");
        if(o.ext&&o.ext.stands) o.ext={...o.ext,stands:{}};
      }
    }catch(e15){}
    try{
      if(!localStorage.getItem("paniniStandReset_v22")){
        localStorage.setItem("paniniStandReset_v22","1");
        if(o.ext&&o.ext.stands) o.ext={...o.ext,stands:{}};
      }
    }catch(e16){}
    try{
      if(!localStorage.getItem("paniniStandReset_v23")){
        localStorage.setItem("paniniStandReset_v23","1");
        if(o.ext&&o.ext.stands) o.ext={...o.ext,stands:{}};
      }
    }catch(e17){}
    try{
      if(!localStorage.getItem("paniniStandReset_v24")){
        localStorage.setItem("paniniStandReset_v24","1");
        if(o.ext&&o.ext.stands) o.ext={...o.ext,stands:{}};
      }
    }catch(e18){}
    try{
      if(!localStorage.getItem("paniniStandReset_v25")){
        localStorage.setItem("paniniStandReset_v25","1");
        if(o.ext&&o.ext.stands) o.ext={...o.ext,stands:{}};
      }
    }catch(e19){}
    try{
      if(!localStorage.getItem("paniniStandReset_v26")){
        localStorage.setItem("paniniStandReset_v26","1");
        if(o.ext&&o.ext.stands) o.ext={...o.ext,stands:{}};
      }
    }catch(e20){}
    try{
      if(!localStorage.getItem("paniniStandReset_v27")){
        localStorage.setItem("paniniStandReset_v27","1");
        if(o.ext&&o.ext.stands) o.ext={...o.ext,stands:{}};
      }
    }catch(e21){}
    try{
      if(!localStorage.getItem("paniniStandReset_v28")){
        localStorage.setItem("paniniStandReset_v28","1");
        if(o.ext&&o.ext.stands) o.ext={...o.ext,stands:{}};
      }
    }catch(e22){}
    try{
      if(!localStorage.getItem("paniniStandReset_v29")){
        localStorage.setItem("paniniStandReset_v29","1");
        if(o.ext&&o.ext.stands) o.ext={...o.ext,stands:{}};
      }
    }catch(e23){}
    try{
      if(!localStorage.getItem("paniniStandReset_v30")){
        localStorage.setItem("paniniStandReset_v30","1");
        if(o.ext) o.ext={...o.ext,stands:{},roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e24){}
    try{
      if(!localStorage.getItem("paniniStandReset_v31")){
        localStorage.setItem("paniniStandReset_v31","1");
        if(o.ext) o.ext={...o.ext,stands:{},roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e25){}
    try{
      if(!localStorage.getItem("paniniStandReset_v32")){
        localStorage.setItem("paniniStandReset_v32","1");
        if(o.ext) o.ext={...o.ext,stands:{},roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e26){}
    try{
      if(!localStorage.getItem("paniniStandReset_v33")){
        localStorage.setItem("paniniStandReset_v33","1");
        if(o.ext) o.ext={...o.ext,stands:{},roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e27){}
    try{
      if(!localStorage.getItem("paniniStandReset_v34")){
        localStorage.setItem("paniniStandReset_v34","1");
        if(o.ext) o.ext={...o.ext,stands:{},roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e28){}
    try{
      if(!localStorage.getItem("paniniStandReset_v35")){
        localStorage.setItem("paniniStandReset_v35","1");
        if(o.ext) o.ext={...o.ext,stands:{},roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e29){}
    try{
      if(!localStorage.getItem("paniniStandReset_v36")){
        localStorage.setItem("paniniStandReset_v36","1");
        if(o.ext) o.ext={...o.ext,stands:{},roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e30){}
    try{
      if(!localStorage.getItem("paniniStandReset_v37")){
        localStorage.setItem("paniniStandReset_v37","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:{},roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e31){}
    try{
      if(!localStorage.getItem("paniniStandReset_v38")){
        localStorage.setItem("paniniStandReset_v38","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:{},roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e32){}
    try{
      if(!localStorage.getItem("paniniStandReset_v39")){
        localStorage.setItem("paniniStandReset_v39","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:{},roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e33){}
    try{
      if(!localStorage.getItem("paniniStandReset_v40")){
        localStorage.setItem("paniniStandReset_v40","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:{},roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e34){}
    try{
      if(!localStorage.getItem("paniniStandReset_v41")){
        localStorage.setItem("paniniStandReset_v41","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:{},roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e35){}
    try{
      if(!localStorage.getItem("paniniStandReset_v42")){
        localStorage.setItem("paniniStandReset_v42","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:{},roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e36){}
    try{
      if(!localStorage.getItem("paniniStandReset_v43")){
        localStorage.setItem("paniniStandReset_v43","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e37){}
    try{
      if(!localStorage.getItem("paniniStandReset_v44")){
        localStorage.setItem("paniniStandReset_v44","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e38){}
    try{
      if(!localStorage.getItem("paniniStandReset_v45")){
        localStorage.setItem("paniniStandReset_v45","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e39){}
    try{
      if(!localStorage.getItem("paniniStandReset_v46")){
        localStorage.setItem("paniniStandReset_v46","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e40){}
    try{
      if(!localStorage.getItem("paniniStandReset_v47")){
        localStorage.setItem("paniniStandReset_v47","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e41){}
    try{
      if(!localStorage.getItem("paniniStandReset_v48")){
        localStorage.setItem("paniniStandReset_v48","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e42){}
    try{
      if(!localStorage.getItem("paniniStandReset_v49")){
        localStorage.setItem("paniniStandReset_v49","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e43){}
    try{
      if(!localStorage.getItem("paniniStandReset_v50")){
        localStorage.setItem("paniniStandReset_v50","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e44){}
    try{
      if(!localStorage.getItem("paniniStandReset_v51")){
        localStorage.setItem("paniniStandReset_v51","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e45){}
    try{
      if(!localStorage.getItem("paniniStandReset_v52")){
        localStorage.setItem("paniniStandReset_v52","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e46){}
    try{
      if(!localStorage.getItem("paniniStandReset_v53")){
        localStorage.setItem("paniniStandReset_v53","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e47){}
    try{
      if(!localStorage.getItem("paniniStandReset_v54")){
        localStorage.setItem("paniniStandReset_v54","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e48){}
    try{
      if(!localStorage.getItem("paniniStandReset_v55")){
        localStorage.setItem("paniniStandReset_v55","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e49){}
    try{
      if(!localStorage.getItem("paniniStandReset_v56")){
        localStorage.setItem("paniniStandReset_v56","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e50){}
    try{
      if(!localStorage.getItem("paniniStandReset_v57")){
        localStorage.setItem("paniniStandReset_v57","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e51){}
    try{
      if(!localStorage.getItem("paniniStandReset_v58")){
        localStorage.setItem("paniniStandReset_v58","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e52){}
    try{
      if(!localStorage.getItem("paniniStandReset_v59")){
        localStorage.setItem("paniniStandReset_v59","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e53){}
    try{
      if(!localStorage.getItem("paniniStandReset_v60")){
        localStorage.setItem("paniniStandReset_v60","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e54){}
    try{
      if(!localStorage.getItem("paniniStandReset_v61")){
        localStorage.setItem("paniniStandReset_v61","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e55){}
    try{
      if(!localStorage.getItem("paniniStandReset_v62")){
        localStorage.setItem("paniniStandReset_v62","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e56){}
    try{
      if(!localStorage.getItem("paniniStandReset_v63")){
        localStorage.setItem("paniniStandReset_v63","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e57){}
    try{
      if(!localStorage.getItem("paniniStandReset_v64")){
        localStorage.setItem("paniniStandReset_v64","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e58){}
    try{
      if(!localStorage.getItem("paniniStandReset_v65")){
        localStorage.setItem("paniniStandReset_v65","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e59){}
    try{
      if(!localStorage.getItem("paniniStandReset_v66")){
        localStorage.setItem("paniniStandReset_v66","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e60){}
    try{
      if(!localStorage.getItem("paniniStandReset_v67")){
        localStorage.setItem("paniniStandReset_v67","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e61){}
    try{
      if(!localStorage.getItem("paniniStandReset_v68")){
        localStorage.setItem("paniniStandReset_v68","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e62){}
    try{
      if(!localStorage.getItem("paniniStandReset_v69")){
        localStorage.setItem("paniniStandReset_v69","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e63){}
    try{
      if(!localStorage.getItem("paniniStandReset_v70")){
        localStorage.setItem("paniniStandReset_v70","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e64){}
    try{
      if(!localStorage.getItem("paniniStandReset_v71")){
        localStorage.setItem("paniniStandReset_v71","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e65){}
    try{
      if(!localStorage.getItem("paniniStandReset_v72")){
        localStorage.setItem("paniniStandReset_v72","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e66){}
    try{
      if(!localStorage.getItem("paniniStandReset_v73")){
        localStorage.setItem("paniniStandReset_v73","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e67){}
    try{
      if(!localStorage.getItem("paniniStandReset_v74")){
        localStorage.setItem("paniniStandReset_v74","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e68){}
    try{
      if(!localStorage.getItem("paniniStandReset_v75")){
        localStorage.setItem("paniniStandReset_v75","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e69){}
    try{
      if(!localStorage.getItem("paniniStandReset_v76")){
        localStorage.setItem("paniniStandReset_v76","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e70){}
    try{
      if(!localStorage.getItem("paniniStandReset_v77")){
        localStorage.setItem("paniniStandReset_v77","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e71){}
    try{
      if(!localStorage.getItem("paniniStandReset_v78")){
        localStorage.setItem("paniniStandReset_v78","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e72){}
    try{
      if(!localStorage.getItem("paniniStandReset_v79")){
        localStorage.setItem("paniniStandReset_v79","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e73){}
    try{
      if(!localStorage.getItem("paniniStandReset_v80")){
        localStorage.setItem("paniniStandReset_v80","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e74){}
    try{
      if(!localStorage.getItem("paniniStandReset_v81")){
        localStorage.setItem("paniniStandReset_v81","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e75){}
    try{
      if(!localStorage.getItem("paniniStandReset_v82")){
        localStorage.setItem("paniniStandReset_v82","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e76){}
    try{
      if(!localStorage.getItem("paniniStandReset_v83")){
        localStorage.setItem("paniniStandReset_v83","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e77){}
    try{
      if(!localStorage.getItem("paniniStandReset_v84")){
        localStorage.setItem("paniniStandReset_v84","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e78){}
    try{
      if(!localStorage.getItem("paniniStandReset_v85")){
        localStorage.setItem("paniniStandReset_v85","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e79){}
    try{
      if(!localStorage.getItem("paniniStandReset_v86")){
        localStorage.setItem("paniniStandReset_v86","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e80){}
    try{
      if(!localStorage.getItem("paniniStandReset_v87")){
        localStorage.setItem("paniniStandReset_v87","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e81){}
    try{
      if(!localStorage.getItem("paniniStandReset_v88")){
        localStorage.setItem("paniniStandReset_v88","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e82){}
    try{
      if(!localStorage.getItem("paniniStandReset_v89")){
        localStorage.setItem("paniniStandReset_v89","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e83){}
    try{
      if(!localStorage.getItem("paniniStandReset_v90")){
        localStorage.setItem("paniniStandReset_v90","1");
        if(o.ext) o.ext={...o.ext,stands:{},tier2:0,roof:0,screen:0,vip:0,med:0,pitch:0};
      }
    }catch(e84){}
    return o; } } }catch(e){} return {coins:2500, season:null}; });
  useEffect(()=>{ try{ localStorage.setItem(ECO_KEY, JSON.stringify(eco)); }catch(e){} },[eco]);
  const SHOP_PACK_KEY="paniniShopPack_v1";
  const [shopPack, setShopPack] = useState(()=>{ try{ const s=localStorage.getItem(SHOP_PACK_KEY); if(s){ const v=JSON.parse(s); return (Array.isArray(v)&&v.length)?v:null; } }catch(e){} return null; });
  useEffect(()=>{ try{ if(!localStorage.getItem("paniniPurgeLO_v1")){ localStorage.setItem("paniniPurgeLO_v1","1");
    const valid=id=>{ const c=CLUBS.find(x=>x.id===id.split("-")[0]); return !!(c && c.lg!=="CH" && c.lg!=="LO"); };
    const v=JSON.parse(localStorage.getItem(EXTRA_KEY)||"[]"); if(Array.isArray(v)){
      const nx=v.filter(valid); const bad=v.length-nx.length;
      if(bad>0){ setExtra(nx); try{ localStorage.setItem(EXTRA_KEY, JSON.stringify(nx)); }catch(e){} setEco(e2=>({...e2, coins:(e2.coins||0)+bad*400})); }
    }
    const s=JSON.parse(localStorage.getItem(SHOP_PACK_KEY)||"null");
    if(Array.isArray(s)&&s.length){ const ns=s.filter(valid);
      if(ns.length!==s.length){ if(ns.length){ try{ localStorage.setItem(SHOP_PACK_KEY, JSON.stringify(ns)); }catch(e){} setShopPack(ns); } else { try{ localStorage.removeItem(SHOP_PACK_KEY); }catch(e){} setShopPack(null); } }
    }
  } }catch(e){} },[]);
  const addCards = ids => { const nx=Array.from(new Set([...extra, ...ids])); setExtra(nx); try{ localStorage.setItem(EXTRA_KEY, JSON.stringify(nx)); }catch(e){} };
  const buy = k => { if((eco.coins||0)<k.price) return; const ids=drawShopPack(k.id, Array.from(new Set([...COLLECTED, ...extra]))); if(!ids || !ids.length) return; try{ localStorage.setItem(SHOP_PACK_KEY, JSON.stringify(ids)); }catch(e){} setEco(e=>({...e, coins:e.coins-k.price})); setShopPack(ids); };
  const shopDone = ids => { addCards(ids); try{ localStorage.removeItem(SHOP_PACK_KEY); }catch(e){} setShopPack(null); };
  const collected = Array.from(new Set([...COLLECTED, ...extra]));
  const pct = (collected.length/total*100);
  const countOf = c => parseSquad(c).filter((_,i)=>collected.includes(c.id+"-"+i)).length;
  const missOf = c => parseSquad(c).length - countOf(c);
  const base = CLUBS.filter(c=>c.lg!=="CH"&&c.lg!=="LO"&&(filter==="ALL"||c.lg===filter));
  const shown = sort==="az" ? base.slice().sort((a,b)=>a.club.localeCompare(b.club,"fr")) : sort==="almost" ? base.slice().sort((a,b)=>missOf(a)-missOf(b)) : sort==="lg" ? base.slice().sort((a,b)=>{const la=LEAGUES.findIndex(l=>l.id===a.lg), lb=LEAGUES.findIndex(l=>l.id===b.lg); return la-lb || a.club.localeCompare(b.club,"fr");}) : base.slice().sort((a,b)=>missOf(b)-missOf(a));
  const lgProg = l => {
    const cs = CLUBS.filter(c=>c.lg===l.id);
    const tot = cs.reduce((s,c)=>s+(c.id==="ico"?30:20),0);
    const got = cs.reduce((s,c)=>s+countOf(c),0);
    return got+"/"+tot;
  };

  /* =====  PRIMES : roue de la fortune quand un club OU un championnat atteint 100 % ===== */
  const CLUB_PRIZE_KEY = "paniniClubPrizes_v1";
  const LG_PRIZE_KEY = "paniniLeaguePrizes_v1";
  const [prizeQueue, setPrizeQueue] = useState([]);
  useEffect(()=>{
    try{
      const gc = JSON.parse(localStorage.getItem(CLUB_PRIZE_KEY)||"[]");
      const gl = JSON.parse(localStorage.getItem(LG_PRIZE_KEY)||"[]");
      const givenC = Array.isArray(gc) ? gc : [];
      const givenL = Array.isArray(gl) ? gl : [];
      const done = [];
      CLUBS.filter(c=>c.lg!=="CH"&&c.lg!=="LO"&&countOf(c)===parseSquad(c).length&&givenC.indexOf(c.id)<0).forEach(c=>done.push({t:"club",id:c.id,c:c}));
      LEAGUES.forEach(l=>{
        const cs = CLUBS.filter(c=>c.lg===l.id);
        if(!cs.length) return;
        const tot = cs.reduce((s,c)=>s+(c.id==="ico"?30:20),0);
        const got = cs.reduce((s,c)=>s+countOf(c),0);
        if(got===tot && givenL.indexOf(l.id)<0) done.push({t:"lg",id:l.id,l:l});
      });
      if(done.length) setPrizeQueue(q=>done.filter(x=>!q.some(y=>y.t===x.t&&y.id===x.id)));
    }catch(e){}
  },[extra]);
  const wheelDone = (item, amount) => {
    try{
      const key = item.t==="lg" ? LG_PRIZE_KEY : CLUB_PRIZE_KEY;
      const g = JSON.parse(localStorage.getItem(key)||"[]");
      const given = Array.isArray(g) ? g : [];
      if(given.indexOf(item.id)<0){ given.push(item.id); localStorage.setItem(key, JSON.stringify(given)); }
    }catch(e){}
    if(amount>0) setEco(e=>({...e, coins:(e.coins||0)+amount}));
    setPrizeQueue(q=>q.slice(1));
  };

  return (
    <div className="min-h-screen" style={{background:"transparent",color:"#fff"}}>
      <style>{`@keyframes packpulse{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}`}</style>
      {/* HEADER */}
      <div className="sticky top-0 z-30 glass" style={{background:"rgba(7,11,20,.8)", borderBottom:"1px solid rgba(255,255,255,.10)"}}>
        <div className="w-full mx-auto px-4 py-3 flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-3">
            <span className="text-3xl" style={{color:"#fbbf24"}}>★</span>
            <div className="flex-1">
              <div className="text-lg font-black leading-tight" style={{background:"linear-gradient(90deg,#fde68a,#f59e0b,#fbbf24,#fde68a)",WebkitBackgroundClip:"text",color:"transparent",textShadow:"0 0 24px rgba(245,158,11,.35)"}}>{T("app.title")}</div>
              <div className="text-[11px] text-white/50">{T("app.sub")}</div>
            </div>
            <div className="text-right">
              <div className="text-xl font-black text-emerald-400" style={{textShadow:"0 0 16px rgba(52,211,153,.5)"}}>{collected.length}<span className="text-white/40 text-sm">/{total}</span></div>
              <div className="text-[10px] text-white/50">{T("app.collected")}</div>
            </div>
            <button onClick={()=>setSetOpen(true)} title={T("nav.settings")} aria-label={T("nav.settings")} className="shrink-0 px-2 py-0.5 rounded-full text-xl leading-none border transition-all hover:scale-110 active:scale-95" style={{background:"rgba(255,255,255,.06)",color:"rgba(255,255,255,.85)",borderColor:"rgba(255,255,255,.14)"}}>⚙️</button>
            <button onClick={()=>setStadOpen(true)} title="Stade" aria-label="Stade" className="shrink-0 leading-none p-0.5 transition-all hover:scale-110 active:scale-95" style={{filter:"drop-shadow(0 0 10px rgba(251,191,36,.55))"}}>
              <div className="block translate-x-[16px] translate-y-[12px]">
                <svg viewBox="0 0 140 101" className="w-[140px] h-[101px] block" role="img">
                  <defs>
                    <linearGradient id="atRoof" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#ffffff"/><stop offset=".55" stopColor="#e9eef7"/><stop offset="1" stopColor="#a9b6cb"/>
                    </linearGradient>
                    <linearGradient id="atBowl" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#1c2846"/><stop offset="1" stopColor="#0a1122"/>
                    </linearGradient>
                    <linearGradient id="atGlass" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#7dd3fc"/><stop offset="1" stopColor="#0c1445"/>
                    </linearGradient>
                    <clipPath id="atClip"><path d="M21 45 L119 45 L113 74 L27 74 Z"/></clipPath>
                  </defs>
                  {/* toiture : dalle plane parfaitement horizontale */}
                  <rect x="6" y="33" width="128" height="7.5" fill="url(#atRoof)"/>
                  <rect x="6" y="40.5" width="128" height="2" fill="#8d9cb5" opacity=".8"/>
                  <rect x="6" y="43.3" width="128" height="1.1" fill="#fde68a" opacity=".55"/>
                  {/* pylônes fins verticaux */}
                  <g stroke="#eef2f9" strokeWidth="1.5" strokeLinecap="round">
                    {[0,1,2,3,4,5,6,7,8,9].map((i)=>(
                      <line key={i} x1={17.4+i*11.68} y1="43" x2={17.4+i*11.68} y2="74"/>
                    ))}
                  </g>
                  {/* volume des tribunes symétrique */}
                  <path d="M21 45 L119 45 L113 74 L27 74 Z" fill="url(#atBowl)"/>
                  <g clipPath="url(#atClip)">
                    {Array.from({length:18}).map((_,i)=>(
                      <line key={i} x1={-12+i*9} y1="80" x2={16+i*9} y2="38" stroke="rgba(255,255,255,.14)" strokeWidth="1.6"/>
                    ))}
                  </g>
                  {/* bandeau vitré horizontal */}
                  <rect x="27" y="66" width="86" height="8" fill="url(#atGlass)" opacity=".9"/>
                  {Array.from({length:10}).map((_,i)=>(
                    <rect key={i} x={31+i*8.4} y="68.4" width="3.2" height="3.2" fill="#fde68a" opacity=".7"/>
                  ))}
                </svg>
              </div>
            </button>
          </div>
          <div className="mt-2 h-2.5 rounded-full bg-white/10 overflow-hidden" style={{boxShadow:"inset 0 1px 3px rgba(0,0,0,.5)"}}>
            <div className="h-full rounded-full transition-all" style={{width:Math.max(pct,1.2)+"%", background:"linear-gradient(90deg,#f59e0b,#fbbf24,#fde68a)", boxShadow:"0 0 12px rgba(251,191,36,.6)"}}/>
          </div>
          {/* ONGLETS ALBUM / COMPO */}
          <div className="mt-2 flex gap-2 flex-wrap">
            <button onClick={()=>setView("album")} className="px-3 py-1 rounded-full text-[11px] font-black border transition-all hover:scale-105 active:scale-95" style={view==="album"?{background:"linear-gradient(135deg,#f59e0b,#fbbf24)",borderColor:"rgba(255,255,255,.5)",color:"#1a1206",boxShadow:"0 0 16px rgba(251,191,36,.5)"}:{background:"rgba(255,255,255,.06)",color:"rgba(255,255,255,.75)",borderColor:"rgba(255,255,255,.14)"}}>ALBUM</button>
            <button onClick={()=>setView("compo")} className="px-3 py-1 rounded-full text-[11px] font-black border transition-all hover:scale-105 active:scale-95" style={view==="compo"?{background:"linear-gradient(135deg,#059669,#34d399)",borderColor:"rgba(255,255,255,.5)",color:"#04120b",boxShadow:"0 0 16px rgba(52,211,153,.5)"}:{background:"rgba(255,255,255,.06)",color:"rgba(255,255,255,.75)",borderColor:"rgba(255,255,255,.14)"}}>{T("nav.compo")}</button>
            <button onClick={()=>{ if(mtab==="tr") setMtab("pl"); setView("match"); }} className="px-3 py-1 rounded-full text-[11px] font-black border transition-all hover:scale-105 active:scale-95" style={view==="match"&&mtab!=="tr"?{background:"linear-gradient(135deg,#dc2626,#f59e0b)",borderColor:"rgba(255,255,255,.5)",color:"#fff",boxShadow:"0 0 16px rgba(245,158,11,.5)"}:{background:"rgba(255,255,255,.06)",color:"rgba(255,255,255,.75)",borderColor:"rgba(255,255,255,.14)"}}>MATCH</button>
            <button onClick={()=>setView("shop")} className="px-3 py-1 rounded-full text-[11px] font-black border transition-all hover:scale-105 active:scale-95" style={view==="shop"?{background:"linear-gradient(135deg,#b45309,#fbbf24)",borderColor:"rgba(255,255,255,.5)",color:"#fff",boxShadow:"0 0 16px rgba(251,191,36,.45)"}:{background:"rgba(255,255,255,.06)",color:"rgba(255,255,255,.75)",borderColor:"rgba(255,255,255,.14)"}}>{T("nav.shop")}</button>
            <button onClick={()=>setView("hall")} className="px-3 py-1 rounded-full text-[11px] font-black border transition-all hover:scale-105 active:scale-95" style={view==="hall"?{background:"linear-gradient(135deg,#78350f,#fbbf24)",borderColor:"rgba(255,255,255,.5)",color:"#fff",boxShadow:"0 0 16px rgba(251,191,36,.45)"}:{background:"rgba(255,255,255,.06)",color:"rgba(255,255,255,.75)",borderColor:"rgba(255,255,255,.14)"}}>{T("nav.legends")}</button>
            <div className="ml-auto flex items-center gap-1 px-2.5 py-0.5 rounded-full" style={{background:"linear-gradient(135deg,#f59e0b,#fbbf24)",border:"1px solid rgba(255,255,255,.45)",boxShadow:"0 0 18px rgba(251,191,36,.45)"}}>
              <Coin s={13}/><span className="text-[13px] font-black" style={{color:"#1a1206"}}>{(eco.coins||0).toLocaleString("fr-FR")}</span>
            </div>
          </div>
          {/* FILTRES */}
          {view==="album" && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            <FilterBtn active={filter==="ALL"} onClick={()=>setFilter("ALL")} accent="#f59e0b">{T("filter.all")}</FilterBtn>
            {LEAGUES.map(l=>(<FilterBtn key={l.id} active={filter===l.id} onClick={()=>setFilter(l.id)} accent={l.accent}>{l.name} <span style={{opacity:.85}}>({lgProg(l)})</span></FilterBtn>))}
          </div>
          )}
        </div>
      </div>

      {/* MINI-BARRE DE TRI (entre les championnats et la grille des clubs) */}
      {view==="album" && (
        <div className="w-full mx-auto px-4 pt-3 pb-0 flex items-center gap-1.5">
          <span className="text-[9px] font-black tracking-widest text-white/40">{T("sort.label")}</span>
          {[["lg",T("sort.lg")],["miss",T("sort.miss")],["almost",T("sort.almost")],["az","A→Z"]].map(t=>(
            <button key={t[0]} onClick={()=>setSort(t[0])} className="px-2 py-0.5 rounded-full text-[9px] font-black border transition-all hover:scale-105 active:scale-95" style={sort===t[0]?{background:"linear-gradient(135deg,#f59e0b,#fbbf24)",color:"#1a1206",borderColor:"rgba(255,255,255,.5)",boxShadow:"0 0 12px rgba(251,191,36,.45)"}:{background:"rgba(255,255,255,.06)",color:"rgba(255,255,255,.6)",borderColor:"rgba(255,255,255,.14)"}}>{t[1]}</button>
          ))}
        </div>
      )}
      {/* GRILLE CLUBS */}
      {view==="album" ? (
      <div className={"w-full mx-auto p-4 grid pb-24 "+(gridCompact?"grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10 2xl:grid-cols-12 gap-2":"grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8 gap-3")}>
        {shown.map(c=>{
          const lg = LEAGUES.find(l=>l.id===c.lg);
          const n = countOf(c);
          const done = n===parseSquad(c).length;
          return (
            <button key={c.id} onClick={()=>setOpenClub(c)}
              className="relative rounded-2xl p-3 text-left transition-all hover:scale-[1.04] active:scale-95 overflow-hidden"
              style={{background:"linear-gradient(140deg,"+c.colors[0]+","+c.colors[1]+")", border:"1px solid "+(done?"rgba(52,211,153,.85)":"rgba(255,255,255,.22)"), boxShadow:done?"0 0 22px rgba(52,211,153,.35), 0 8px 24px rgba(0,0,0,.45)":"0 8px 24px rgba(0,0,0,.45), 0 0 16px "+c.colors[0]+"55"}}>
              <span className="fut-sheen"/>
              <div className="relative flex items-center gap-2">
                <span className="shrink-0" style={{filter:"drop-shadow(0 3px 6px rgba(0,0,0,.65)) drop-shadow(0 0 9px rgba(255,255,255,.28))"}}>
                  <Bdg id={c.id} size={34}/>
                </span>
                <div className="flex-1 min-w-0">
                  <div className="font-black text-sm truncate text-white" style={{textShadow:"0 1px 3px rgba(0,0,0,.6)"}}>{c.club}</div>
                  <div className="text-[12px] font-bold truncate text-white" style={{textShadow:"0 1px 3px rgba(0,0,0,.6)"}}>{lg.name}</div>
                </div>
                {done && <span className="text-lg shrink-0" style={{color:"#34d399"}}>✓</span>}
              </div>
              <div className="relative mt-2 flex items-center gap-2 rounded-full px-2 py-1" style={{background:"rgba(0,0,0,.38)"}}>
                <div className="flex-1 h-1.5 rounded-full bg-black/50 overflow-hidden">
                  <div className="h-full rounded-full" style={{width:(n/parseSquad(c).length*100)+"%", background:done?"linear-gradient(90deg,#34d399,#6ee7b7)":"linear-gradient(90deg,#fbbf24,#fde68a)", boxShadow:"0 0 8px rgba(251,191,36,.7)"}}/>
                </div>
                <span className="text-[10px] font-bold text-white">{n}/{c.id==="ico"?30:20}</span>
              </div>
            </button>
          );
        })}
      </div>
      ) : view==="compo" ? (
        <CompoView collected={collected} />
      ) : view==="match" ? (
        <MatchView eco={eco} setEco={setEco} mtab={mtab} setMtab={setMtab}/>
      ) : view==="hall" ? (
        <HallOfFameView eco={eco}/>
      ) : (
        <ShopView eco={eco} onBuy={buy} />
      )}

      {/* BOUTON FLOTTANT PACK */}
      {!packOpen && (
        <button onClick={()=>setShowOverlay(true)}
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 px-6 py-3 rounded-full font-black text-base"
          style={{background:"linear-gradient(90deg,#dc2626,#f59e0b)", color:"#fff", boxShadow:"0 0 24px #f59e0b88", animation:"packpulse 1.2s ease-in-out infinite"}}>
          {T("pack.cta")}
        </button>
      )}
      {showOverlay && !packOpen && <PackOverlay packIds={LAST_PACK} onDone={()=>{ addCards(LAST_PACK); try{ localStorage.setItem("paniniPackSig", PACK_SIG); }catch(e){} setPackOpen(true); }} />}
      {shopPack && <PackOverlay packIds={shopPack} onDone={()=>shopDone(shopPack)} />}
      {splashOn && <SplashScreen onEnter={()=>setSplashOn(false)}/>}
      {prizeQueue.length>0 && !shopPack && !showOverlay && <PrizeWheel item={prizeQueue[0]} onDone={wheelDone}/>}
      {setOpen && <SettingsView muted={muted} setMuted={setMutedS} glideSlow={glideSlow} setGlideSlow={setGlideSlow} matchSlow={matchSlow} setMatchSlow={setMatchSlow} diff={diff} setDiff={setDiff} langV={langV} setLangV={setLangP} theme={theme} setTheme={setThemeP} quiz={quiz} setQuiz={setQuizP} hideStr={hideStr} setHideStr={setHideStrP} vol={vol} setVol={setVol} confOn={confOn} setConfOn={setConfOn} homeAdv={homeAdv} setHomeAdv={setHomeAdv} gridCompact={gridCompact} setGridCompact={setGridCompact} anthem={anthem} setAnthem={setAnthem} splashOn={splashOn} setSplashOn={setSplashP} onOpenSave={()=>{setSetOpen(false);setExp(true);}} onClose={()=>setSetOpen(false)}/>}
      {stadOpen && <StadiumModal eco={eco} setEco={setEco} onClose={()=>setStadOpen(false)}/>}
      {openClub && <ClubModal club={openClub} collected={collected} onClose={()=>setOpenClub(null)} />}
      {exp&&<div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80" onClick={()=>setExp(false)}>
        <div className="rounded-2xl p-4 max-w-lg w-full bg-white/5 border border-white/10" onClick={(e)=>e.stopPropagation()}>
          <div className="text-sm font-black text-white mb-2">{T("save.title")}</div>
          <textarea ref={taRef} defaultValue={dumpSave()} className="w-full h-40 text-[10px] p-2 rounded-lg bg-black/40 text-white/80 border border-white/15"/>
          <div className="flex flex-wrap gap-2 mt-2">
            <button onClick={()=>{try{navigator.clipboard.writeText(taRef.current.value);}catch(e){}}} className="px-4 py-1.5 rounded-full font-black text-[11px] text-white" style={{background:"linear-gradient(90deg,#b45309,#fbbf24)"}}>{T("save.copy")}</button>
            <button onClick={()=>{try{const o=JSON.parse(taRef.current.value);Object.keys(o).forEach(k=>localStorage.setItem(k,o[k]));location.reload();}catch(e){alert(T("save.bad"));}}} className="px-4 py-1.5 rounded-full font-black text-[11px] text-white" style={{background:"linear-gradient(90deg,#059669,#34d399)"}}>{T("save.import")}</button>
            <button onClick={()=>{fetch("save-panini.json").then(r=>{if(!r.ok)throw 0;return r.text();}).then(t=>{const o=JSON.parse(t);Object.keys(o).forEach(k=>localStorage.setItem(k,o[k]));location.reload();}).catch(()=>alert(T("save.missing")));}} className="px-4 py-1.5 rounded-full font-black text-[11px] text-white" style={{background:"linear-gradient(90deg,#0369a1,#38bdf8)"}}>{T("save.restore")}</button>
            <button onClick={()=>{fetch("save-panini.json",{method:"POST",body:dumpSave()}).then(r=>{if(!r.ok)throw 0;alert(T("save.written"));}).catch(()=>alert(T("save.noWrite")));}} className="px-4 py-1.5 rounded-full font-black text-[11px] text-white" style={{background:"linear-gradient(90deg,#7c3aed,#c084fc)"}}>{T("save.file")}</button>
          </div>
        </div>
      </div>}
    </div>
  );
}
