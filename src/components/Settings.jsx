// components/Settings — panneau  plein écran : tous les paramètres du jeu
import { T, lang, DIFF_LABELS, DIFF_DESC, THEME_IDS, THEME_LABELS, QUIZ_IDS, QUIZ_LABELS, QUIZ_DESC, VOL_IDS, VOL_LABELS, HOME_IDS, HOME_LABELS, HOME_DESC, GRID_LABELS } from "../lib/i18n.js";

const ANTHEMS = [
  ["fcu","Union Berlin"],["fro","Frosinone"],["ras","Strasbourg"],["whu","West Ham"],["tot","Tottenham"],
  ["mun","Manchester United"],["ips","Ipswich"],["sun","Sunderland"],["bay","Bayern Munich"],["bar","Barcelone"],
  ["rom","Roma"],["che","Chelsea"],["udi","Udinese"],["mil","AC Milan"]
];

export function SettingsView({ muted, setMuted, glideSlow, setGlideSlow, matchSlow, setMatchSlow, diff, setDiff, langV, setLangV, theme, setTheme, quiz, setQuiz, hideStr, setHideStr, vol, setVol, confOn, setConfOn, homeAdv, setHomeAdv, gridCompact, setGridCompact, anthem, setAnthem, splashOn, setSplashOn, onOpenSave, onClose }){
  const L = lang();
  function clearAll(){
    if(!confirm(T("set.clear.q1"))) return;
    if(!confirm(T("set.clear.q2"))) return;
    try{ Object.keys(localStorage).filter(k=>k.indexOf("panini")===0).forEach(k=>localStorage.removeItem(k)); }catch(e){}
    location.reload();
  }
  const Row = ({ children }) => (
    <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl mb-3" style={{background:"rgba(0,0,0,.35)",border:"1px solid rgba(255,255,255,.08)"}}>{children}</div>
  );
  const Pill = ({ on, onPick, onTxt, onStyle, offStyle }) => (
    <button onClick={onPick} className="shrink-0 px-6 py-2.5 rounded-full text-[12px] font-black border transition-all active:scale-95"
      style={on?{...onStyle,borderColor:"rgba(255,255,255,.5)"}:{...offStyle,borderColor:"rgba(255,255,255,.2)"}}>{onTxt}</button>
  );
  const Group = ({ opts, value, onPick, labels }) => (
    <div className="flex gap-1.5 shrink-0 flex-wrap justify-end">
      {opts.map(o=>(
        <button key={o} onClick={()=>onPick(o)} className="px-3 py-2.5 rounded-full text-[11px] font-black border transition-all active:scale-95"
          style={value===o?{background:"linear-gradient(90deg,#dc2626,#f59e0b)",color:"#fff",borderColor:"rgba(255,255,255,.5)",boxShadow:"0 0 12px rgba(245,158,11,.45)"}:{background:"rgba(255,255,255,.08)",color:"rgba(255,255,255,.7)",borderColor:"rgba(255,255,255,.2)"}}>{labels[opts.indexOf(o)]}</button>
      ))}
    </div>
  );
  const DIFFS=[-1,0,1,2];
  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto" style={{background:"linear-gradient(180deg,#020617,#111827 55%,#1e1b4b)"}} onClick={onClose}>
      <div className="min-h-full flex items-center justify-center p-4" onClick={(e)=>e.stopPropagation()}>
        <div className="w-full max-w-2xl p-6 rounded-3xl" style={{background:"rgba(15,23,42,.6)",border:"1px solid rgba(255,255,255,.12)",boxShadow:"0 20px 60px rgba(0,0,0,.6)"}}>
          <div className="flex items-center justify-between mb-5">
            <div className="text-2xl font-black text-white">{T("set.title")}</div>
            <button onClick={onClose} className="px-4 py-2 rounded-full text-[13px] font-black border transition-all hover:scale-105 active:scale-95" style={{background:"linear-gradient(90deg,#dc2626,#f59e0b)",color:"#fff",borderColor:"rgba(255,255,255,.5)",boxShadow:"0 0 14px rgba(245,158,11,.4)"}}>{T("set.close")}</button>
          </div>
          <Row>
            <div className="min-w-0">
              <div className="text-[14px] font-black text-white">{T("set.lang")}</div>
              <div className="text-[11px] font-bold text-white/50">{T("set.lang.desc")}</div>
            </div>
            <Group opts={["fr","en"]} value={langV} onPick={setLangV} labels={["🇫🇷 FRANÇAIS","🇬🇧 ENGLISH"]} />
          </Row>
          <Row>
            <div className="min-w-0">
              <div className="text-[14px] font-black text-white">{T("set.sound")}</div>
              <div className="text-[11px] font-bold text-white/50">{muted?T("set.sound.off"):T("set.sound.on")}</div>
            </div>
            <Pill on={!muted} onPick={()=>setMuted(!muted)} onTxt="ON" offTxt="OFF"
              onStyle={{background:"linear-gradient(90deg,#059669,#34d399)",color:"#04120b"}}
              offStyle={{background:"rgba(239,68,68,.25)",color:"#fca5a5"}}/>
          </Row>
          <Row>
            <div className="min-w-0">
              <div className="text-[14px] font-black text-white">{T("set.volume")}</div>
              <div className="text-[11px] font-bold text-white/50">{T("set.volume.desc")}</div>
            </div>
            <Group opts={VOL_IDS} value={vol} onPick={setVol} labels={VOL_LABELS[L]} />
          </Row>
          <Row>
            <div className="min-w-0">
              <div className="text-[14px] font-black text-white">{T("set.theme")}</div>
              <div className="text-[11px] font-bold text-white/50">{THEME_LABELS[L][THEME_IDS.indexOf(theme)]}</div>
            </div>
            <Group opts={THEME_IDS} value={theme} onPick={setTheme} labels={THEME_LABELS[L]} />
          </Row>
          <Row>
            <div className="min-w-0">
              <div className="text-[14px] font-black text-white">{T("set.diff")}</div>
              <div className="text-[11px] font-bold text-white/50">{DIFF_DESC[L][diff+1]}</div>
            </div>
            <Group opts={DIFFS} value={diff} onPick={setDiff} labels={DIFF_LABELS[L]} />
          </Row>
          <Row>
            <div className="min-w-0">
              <div className="text-[14px] font-black text-white">{T("set.quiz")}</div>
              <div className="text-[11px] font-bold text-white/50">{QUIZ_DESC[L][QUIZ_IDS.indexOf(quiz)]}</div>
            </div>
            <Group opts={QUIZ_IDS} value={quiz} onPick={setQuiz} labels={QUIZ_LABELS[L]} />
          </Row>
          <Row>
            <div className="min-w-0">
              <div className="text-[14px] font-black text-white">{T("set.home")}</div>
              <div className="text-[11px] font-bold text-white/50">{HOME_DESC[L][HOME_IDS.indexOf(homeAdv)]}</div>
            </div>
            <Group opts={HOME_IDS} value={homeAdv} onPick={setHomeAdv} labels={HOME_LABELS[L]} />
          </Row>
          <Row>
            <div className="min-w-0">
              <div className="text-[14px] font-black text-white">{T("set.anthem")}</div>
              <div className="text-[11px] font-bold text-white/50">{T("set.anthem.desc")}</div>
            </div>
            <select value={anthem} onChange={(e)=>setAnthem(e.target.value)} className="shrink-0 max-w-[46%] px-3 py-2.5 rounded-full text-[11px] font-black" style={{background:"rgba(0,0,0,.45)",color:"#fbbf24",border:"1px solid rgba(255,255,255,.25)"}}>
              <option value="boss">{T("set.anthem.def")}</option>
              {ANTHEMS.map(a=>(<option key={a[0]} value={a[0]}>{a[1]}</option>))}
            </select>
          </Row>
          <Row>
            <div className="min-w-0">
              <div className="text-[14px] font-black text-white">{T("set.splash")}</div>
              <div className="text-[11px] font-bold text-white/50">{splashOn?T("set.splash.on"):T("set.splash.off")}</div>
            </div>
            <Pill on={splashOn} onPick={()=>setSplashOn(!splashOn)} onTxt="ON" offTxt="OFF"
              onStyle={{background:"linear-gradient(90deg,#059669,#34d399)",color:"#04120b"}}
              offStyle={{background:"rgba(255,255,255,.08)",color:"#fbbf24"}}/>
          </Row>
          <Row>
            <div className="min-w-0">
              <div className="text-[14px] font-black text-white">{T("set.conf")}</div>
              <div className="text-[11px] font-bold text-white/50">{confOn?T("set.conf.on"):T("set.conf.off")}</div>
            </div>
            <Pill on={confOn} onPick={()=>setConfOn(!confOn)} onTxt="ON" offTxt="OFF"
              onStyle={{background:"linear-gradient(90deg,#059669,#34d399)",color:"#04120b"}}
              offStyle={{background:"rgba(255,255,255,.08)",color:"#fbbf24"}}/>
          </Row>
          <Row>
            <div className="min-w-0">
              <div className="text-[14px] font-black text-white">{T("set.grid")}</div>
              <div className="text-[11px] font-bold text-white/50">{gridCompact?(L==="en"?"More clubs per row":"Plus de clubs par ligne"):(L==="en"?"Classic view":"Vue classique")}</div>
            </div>
            <Group opts={["normal","compact"]} value={gridCompact?"compact":"normal"} onPick={(v)=>setGridCompact(v==="compact")} labels={GRID_LABELS[L]} />
          </Row>
          <Row>
            <div className="min-w-0">
              <div className="text-[14px] font-black text-white">{T("set.hide")}</div>
              <div className="text-[11px] font-bold text-white/50">{hideStr?T("set.hide.off"):T("set.hide.on")}</div>
            </div>
            <Pill on={!hideStr} onPick={()=>setHideStr(!hideStr)} onTxt={L==="en"?"SHOWN":"AFFICHÉE"} offTxt={L==="en"?"HIDDEN":"CACHÉE"}
              onStyle={{background:"linear-gradient(90deg,#0369a1,#38bdf8)",color:"#fff"}}
              offStyle={{background:"rgba(255,255,255,.08)",color:"#fbbf24"}}/>
          </Row>
          <Row>
            <div className="min-w-0">
              <div className="text-[14px] font-black text-white">{T("set.glide")}</div>
              <div className="text-[11px] font-bold text-white/50">{glideSlow?T("set.glide.slow"):T("set.glide.normal")}{T("set.glide.during")}</div>
            </div>
            <Pill on={!glideSlow} onPick={()=>setGlideSlow(!glideSlow)} onTxt={L==="en"?"NORMAL":"NORMAL"} offTxt={L==="en"?"SLOW":"LENT"}
              onStyle={{background:"linear-gradient(90deg,#0369a1,#38bdf8)",color:"#fff"}}
              offStyle={{background:"rgba(255,255,255,.08)",color:"#fbbf24"}}/>
          </Row>
          <Row>
            <div className="min-w-0">
              <div className="text-[14px] font-black text-white">{T("set.speed")}</div>
              <div className="text-[11px] font-bold text-white/50">{matchSlow?T("set.speed.slow"):T("set.speed.normal")}{T("set.speed.next")}</div>
            </div>
            <Pill on={!matchSlow} onPick={()=>setMatchSlow(!matchSlow)} onTxt={L==="en"?"NORMAL":"NORMALE"} offTxt={L==="en"?"SLOW":"LENTE"}
              onStyle={{background:"linear-gradient(90deg,#0369a1,#38bdf8)",color:"#fff"}}
              offStyle={{background:"rgba(255,255,255,.08)",color:"#fbbf24"}}/>
          </Row>
          <button onClick={onOpenSave} className="mt-4 w-full py-3 rounded-full text-[12px] font-black text-white transition-all active:scale-95" style={{background:"linear-gradient(90deg,#0369a1,#38bdf8)",boxShadow:"0 0 14px rgba(56,189,248,.35)"}}>{T("set.save")}</button>
          <button onClick={clearAll} className="mt-3 w-full py-3 rounded-full text-[12px] font-black transition-all active:scale-95" style={{background:"rgba(239,68,68,.25)",color:"#fca5a5",border:"1px solid rgba(239,68,68,.5)"}}>{T("set.clear")}</button>
        </div>
      </div>
    </div>
  );
}
