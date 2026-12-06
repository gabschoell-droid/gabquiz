// components/HallOfFame — le musée des légendes du FC GAB (stats toutes saisons)
import { useMemo } from "react";
import { CLUBS } from "../data/clubs.js";
import { parseSquad, natOf } from "../data/players.js";
import { PlayerFace } from "./Faces.jsx";
import { ENAME, nameOf, sortTable, cupName } from "../game/engine.js";

const GAB_KIT = ["#f0b429", "#b45309"];

function LegendFace({ name, byName, size }){
  const p = byName.get(name) || {};
  return <PlayerFace name={name} nat={natOf(name, p.lg || "PL")} colors={GAB_KIT} pattern="solid" pos={p.pos} size={size}/>;
}

function LegendList({ title, emoji, data, byName, top, unit }){
  const names = Object.keys(data).sort((a,b)=>data[b]-data[a]).slice(0, top);
  if(!names.length) return null;
  return (
    <div>
      <div className="text-[10px] font-black text-white/60 tracking-widest mb-1.5">{emoji} {title}</div>
      {names.map((n,i)=>(
        <div key={n} className="flex items-center gap-2 px-3 py-1.5 rounded-xl mb-1.5" style={{background:i===0?"linear-gradient(90deg,rgba(251,191,36,.22),rgba(0,0,0,.25))":"rgba(0,0,0,.25)",border:i===0?"1px solid rgba(251,191,36,.45)":"1px solid rgba(255,255,255,.06)"}}>
          <span className="w-5 text-center text-[11px] font-black" style={{color:"rgba(255,255,255,.45)"}}>{i+1}</span>
          <LegendFace name={n} byName={byName} size={30}/>
          <span className="flex-1 truncate text-[12px] font-black text-white">{n}</span>
          <span className="text-[12px] font-black text-amber-300">{data[n]}<span className="text-white/40 text-[9px]"> {unit}</span></span>
        </div>
      ))}
    </div>
  );
}

function Podium({ data, byName, unit }){
  const names = Object.keys(data).sort((a,b)=>data[b]-data[a]).slice(0,3);
  if(!names.length) return null;
  const medals = ["★","◆","●"];
  return (
    <div className="grid grid-cols-3 gap-2 mb-3">
      {names.map((n,i)=>(
        <div key={n} className="rounded-2xl p-2 text-center" style={{background:i===0?"linear-gradient(160deg,rgba(180,83,9,.55),rgba(251,191,36,.22))":"rgba(0,0,0,.3)",border:i===0?"1px solid rgba(251,191,36,.6)":"1px solid rgba(255,255,255,.1)",boxShadow:i===0?"0 0 18px rgba(251,191,36,.3)":"none"}}>
          <div className="text-xl leading-none mb-1">{medals[i]}</div>
          <div className="flex justify-center"><LegendFace name={n} byName={byName} size={i===0?56:44}/></div>
          <div className="text-[11px] font-black text-white truncate mt-1">{n}</div>
          <div className="text-[14px] font-black text-amber-300">{data[n]}<span className="text-white/40 text-[9px]"> {unit}</span></div>
        </div>
      ))}
    </div>
  );
}

function RecordRow({ label, value }){
  return (
    <div className="flex items-center justify-between px-3 py-1.5 rounded-xl mb-1.5" style={{background:"rgba(0,0,0,.25)"}}>
      <span className="text-[11px] font-bold text-white/70">{label}</span>
      <span className="text-[11px] font-black text-amber-300 text-right">{value}</span>
    </div>
  );
}

export function HallOfFameView({ eco }){
  const byName = useMemo(()=>{ const m=new Map(); CLUBS.forEach(c=>{ if(c.lg==="CH"||c.lg==="LO")return; parseSquad(c).forEach(p=>{ if(!m.has(p.name)) m.set(p.name, {pos:p.pos, lg:c.lg}); }); }); return m; },[]);
  const legacy=(eco.legacy&&eco.legacy.cup)||[];
  const H=eco.hof||{};
  const sc=eco.sc||{}, as=eco.as||{}, cs=eco.cs||{};
  const nTitle=legacy.filter(x=>x.pos===1).length;
  const nCar=legacy.filter(x=>x.car).length;
  const nFa=legacy.filter(x=>x.fa).length;
  const nEu=legacy.filter(x=>x.eu).length;
  const nBd=legacy.filter(x=>x.bd&&x.bd.indexOf("FC GAB")>=0).length;
  const nT=nTitle+nCar+nFa+nEu;
  const goalsAll=Object.keys(sc).reduce((t,k)=>t+sc[k],0);
  const hasAny=legacy.length>0||Object.keys(sc).length>0||Object.keys(as).length>0||(H.tot&&H.tot.m>0);
  const bestSeasonScorer=(()=>{ let best=null; legacy.forEach(x=>{ if(x.sc&&x.sc.g&&(!best||x.sc.g>best.g)) best=x.sc; }); return best; })();
  const tot=H.tot||{};
  return (
    <div className="w-full mx-auto p-4 pb-24">
      {/* HERO */}
      <div className="relative rounded-2xl overflow-hidden mb-3 p-4" style={{background:"linear-gradient(135deg,#78350f 0%,#b45309 55%,#1e1b4b 100%)",boxShadow:"0 10px 30px rgba(0,0,0,.45)"}}>
        <div className="absolute inset-0" style={{background:"radial-gradient(circle at 15% 10%, rgba(251,191,36,.25), transparent 45%)"}}/>
        <div className="relative flex items-center gap-4">
          <div className="text-4xl" style={{color:"#fbbf24"}}>★</div>
          <div className="flex-1 min-w-0">
            <div className="text-lg font-black text-white tracking-wide">HALL OF FAME — FC GAB </div>
            <div className="text-[11px] font-bold text-white/80">Le musée des légendes du club · toutes saisons confondues</div>
          </div>
          <div className="text-center rounded-2xl px-4 py-2 shrink-0" style={{background:"linear-gradient(160deg,#fbbf24,#d97706)",boxShadow:"0 0 20px rgba(251,191,36,.45)"}}>
            <div className="text-3xl font-black text-white leading-none">{nT}</div>
            <div className="text-[9px] font-black tracking-widest text-white/90">TROPHÉE{nT>1?"S":""}</div>
          </div>
        </div>
        {tot.m>0&&(
          <div className="relative mt-3 flex flex-wrap gap-1.5">
            {[["Matchs",tot.m],["Victoires",tot.w],["Nuls",tot.d],["Défaites",tot.l],["Buts marqués",tot.gf]].map(x=>(
              <span key={x[0]} className="px-2.5 py-1 rounded-full text-[10px] font-black text-white" style={{background:"rgba(0,0,0,.35)",border:"1px solid rgba(255,255,255,.2)"}}>{x[0]} : <span className="text-amber-300">{x[1]}</span></span>
            ))}
          </div>
        )}
      </div>

      {!hasAny?(
        <div className="rounded-2xl p-6 text-center bg-white/5 border border-white/10">
          <div className="text-4xl mb-2" style={{color:"#fbbf24"}}>★</div>
          <div className="text-sm font-black text-white">LE MUSÉE EST EN CONSTRUCTION…</div>
          <div className="text-[12px] font-bold text-white/60 mt-2">Joue des matchs avec le FC GAB  et inscris tes premières légendes : buteurs, records et trophées atterriront ici automatiquement.</div>
        </div>
      ):(
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {/* COLONNE GAUCHE : LÉGENDES */}
          <div className="rounded-2xl p-4 bg-white/5 border border-white/10">
            <div className="text-lg font-black text-white mb-1"> LÉGENDES DU CLUB</div>
            <div className="text-[11px] font-bold text-white/60 mb-3">Meilleurs buteurs de l'histoire du FC GAB · {goalsAll} but{goalsAll>1?"s":""} marqués par l'équipe</div>
            <Podium data={sc} byName={byName} unit="buts"/>
            <LegendList title="BUTEURS (TOUS TEMPS)" emoji="★" data={sc} byName={byName} top={10} unit="buts"/>
            <LegendList title="PASSES DÉCISIVES" emoji="◆" data={as} byName={byName} top={5} unit="passes"/>
            <LegendList title="CLEAN SHEETS" emoji="●" data={cs} byName={byName} top={3} unit="matchs"/>
            {(eco.legends||[]).length>0&&(
              <div className="mt-3 rounded-2xl p-3" style={{background:"linear-gradient(160deg,rgba(180,83,9,.3),rgba(0,0,0,.35))",border:"1px solid rgba(251,191,36,.55)"}}>
                <div className="text-[10px] font-black tracking-widest mb-2" style={{color:"#fde68a"}}>LÉGENDES DORÉES · 50 TITULARISATIONS</div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(eco.legends||[]).map(n=>(
                    <div key={n} className="rounded-xl p-2 text-center" style={{background:"rgba(0,0,0,.4)",border:"1px solid rgba(251,191,36,.45)"}}>
                      <div className="flex justify-center"><LegendFace name={n} byName={byName} size={44}/></div>
                      <div className="text-[11px] font-black text-white truncate mt-1">{n}</div>
                      <div className="text-[10px] font-black" style={{color:"#fbbf24"}}>{(eco.app||{})[n]||0} titularisations</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* COLONNE DROITE : VITRINE + RECORDS + SAISONS */}
          <div className="flex flex-col gap-3">
            {/* VITRINE À TROPHÉES */}
            <div className="rounded-2xl p-4 bg-white/5 border border-white/10">
              <div className="text-lg font-black text-white mb-2"> LA VITRINE</div>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {[
                  ["★","TITRES",nTitle],
                  [ENAME.ucl[0],"LDC",legacy.filter(x=>x.eu==="ucl").length],
                  [ENAME.uel[0],"EUROPA",legacy.filter(x=>x.eu==="uel").length],
                  [ENAME.uec[0],"CONF.",legacy.filter(x=>x.eu==="uec").length],
                  ["★","CARABAO",nCar],
                  ["★","FA CUP",nFa],
                  ["♛","BALLONS D'OR",nBd]
                ].map(t=>(
                  <div key={t[1]} className="rounded-xl p-2 text-center" style={{background:t[2]>0?"linear-gradient(160deg,rgba(180,83,9,.5),rgba(251,191,36,.2))":"rgba(0,0,0,.25)",border:t[2]>0?"1px solid rgba(251,191,36,.5)":"1px solid rgba(255,255,255,.06)",boxShadow:t[2]>0?"0 0 14px rgba(251,191,36,.25)":"none",opacity:t[2]>0?1:.55}}>
                    <div className="text-xl leading-none">{t[0]}</div>
                    <div className="text-lg font-black" style={{color:t[2]>0?"#fbbf24":"rgba(255,255,255,.4)"}}>{t[2]}</div>
                    <div className="text-[8px] font-black text-white/60 tracking-widest">{t[1]}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* RECORDS */}
            <div className="rounded-2xl p-4 bg-white/5 border border-white/10">
              <div className="text-lg font-black text-white mb-2"> RECORDS DU CLUB</div>
              <RecordRow label="Meilleure saison (points)" value={H.bp?("Saison "+H.bp.y+" · "+H.bp.pts+" pts"):"—"} />
              <RecordRow label="Plus grosse victoire" value={H.bw?(H.bw.gm+"-"+H.bw.go+" vs "+nameOf(H.bw.opp)):"—"} />
              <RecordRow label="Meilleure série de victoires" value={H.streak?(H.streak+" match"+(H.streak>1?"s":"")):"—"} />
              <RecordRow label="Meilleur buteur sur une saison" value={bestSeasonScorer?(bestSeasonScorer.n+" · "+bestSeasonScorer.g+" buts"):"—"} />
              <RecordRow label="Derbies du Top 6 gagnés" value={(H.derby&&H.derby.tot)?(H.derby.w+" sur "+H.derby.tot):"—"} />
              <RecordRow label="Saisons terminées" value={legacy.length||"—"} />
            </div>

            {/* COURBE DES SAISONS */}
            {legacy.length>0&&(()=>{const pts=legacy.map(x=>({label:"S"+x.y,pos:x.pos}));if(eco.career&&eco.career.table){const rows=sortTable(eco.career.table);const p=rows.findIndex(r=>r.id==="boss")+1;if(p>0)pts.push({label:"En cours",pos:p,live:true});}
              const x0=34,x1=304,H=150,yP=pos=>12+Math.min(19,Math.max(0,pos-1))*(118/19);
              const xs=pts.map((_,i)=>pts.length>1?x0+(x1-x0)*i/(pts.length-1):(x0+x1)/2);
              const ys=pts.map(pt=>yP(pt.pos));
              const line=pts.map((pt,i)=>(i===0?"M":"L")+xs[i]+" "+ys[i]).join(" ");
              return (
              <div className="rounded-2xl p-4 bg-white/5 border border-white/10">
                <div className="text-lg font-black text-white mb-2">COURBE DES SAISONS</div>
                <svg viewBox={"0 0 320 "+H} className="w-full block">
                  {[1,4,17,20].map(p=>(<g key={p}><line x1={x0} x2={x1} y1={yP(p)} y2={yP(p)} stroke={p===1?"#fbbf24":(p===4?"#34d399":(p===17?"#f87171":"rgba(255,255,255,.25)"))} strokeWidth="1" strokeDasharray={(p===1||p===20)?"":"4 4"} opacity={p===20?.3:.8}/><text x={x0-6} y={yP(p)+3} textAnchor="end" fontSize="8" fontWeight="900" fill={p===1?"#fbbf24":(p===4?"#34d399":(p===17?"#f87171":"rgba(255,255,255,.4)"))}>{p}</text></g>))}
                  <path d={line} fill="none" stroke="#f59e0b" strokeWidth="2.5" strokeLinejoin="round"/>
                  {pts.map((pt,i)=>(<g key={i}><circle cx={xs[i]} cy={ys[i]} r={pt.live?4:5} fill={pt.live?"#020617":"#fbbf24"} stroke={pt.live?"#fbbf24":"#b45309"} strokeWidth="2"/><text x={xs[i]} y={ys[i]-9} textAnchor="middle" fontSize="9" fontWeight="900" fill={pt.live?"#fbbf24":"#fff"}>{pt.pos}</text><text x={xs[i]} y={H-6} textAnchor="middle" fontSize="7.5" fontWeight="900" fill="rgba(255,255,255,.5)">{pt.label}</text></g>))}
                </svg>
                <div className="flex flex-wrap gap-2 mt-1 text-[8px] font-black">
                  <span className="text-amber-300">1 : TITRE</span><span className="text-emerald-300">TOP 4 : LDC</span><span className="text-red-300">17+ : RELÉGATION</span>
                </div>
              </div>
            );})()}

            {/* HISTORIQUE PAR SAISON */}
            {legacy.length>0&&(
              <div className="rounded-2xl p-4 bg-white/5 border border-white/10">
                <div className="text-lg font-black text-white mb-2"> HISTORIQUE PAR SAISON</div>
                {legacy.slice().reverse().map(x=>(
                  <div key={x.y} className="px-3 py-2 rounded-xl mb-1.5" style={{background:x.pos===1?"linear-gradient(90deg,rgba(251,191,36,.22),rgba(0,0,0,.25))":"rgba(0,0,0,.25)"}}>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-black text-white/70">SAISON {x.y}</span>
                      <span className="text-[11px] font-black text-right" style={{color:x.pos===1?"#fbbf24":"#fff"}}>{x.pos===1?("CHAMPION "+(x.lg||"PL")):((x.lg||"PL")+" "+x.pos+"e")}{x.pts?(" · "+x.pts+" pts"):""}</span>
                    </div>
                    <div className="text-[10px] font-bold text-white/60 mt-0.5">
                      {[x.car?cupName(x.lg||"PL","car"):null,x.fa?cupName(x.lg||"PL","fa"):null,x.eu?ENAME[x.eu][1]:null,x.bd?x.bd:null].filter(Boolean).join(" · ")||"—"}
                      {x.sc?(" ·  "+x.sc.n+" : "+x.sc.g+" buts"):""}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
