// game/engine — extrait du mono-fichier App.jsx (refacto module), code inchangé
import { R, eR } from "../lib/rng.js";
import { CLUBS, clubOf } from "../data/clubs.js";
import { parseSquad, playerById } from "../data/players.js";
import { out } from "../audio/audio.js";
import { FORMATIONS, loadXIRaw, xiStrength } from "../components/Compo.jsx";

export function poisson(l){ let L=Math.exp(-l), k=0, p=1; do{ k++; p*=R(); }while(p>L); return k-1; }
export function clubStrength(c){ const sq=parseSquad(c).slice().sort((a,b)=>b.rating-a.rating).slice(0,11); return sq.reduce((t,p)=>t+p.rating,0)/sq.length; }
export function drawShopPack(kind, collectedIds){
  const pool=[];
  CLUBS.forEach(c=>{ if(c.lg==="CH"||c.lg==="LO")return; parseSquad(c).forEach((p,i)=>{ const id=c.id+"-"+i; if(collectedIds.indexOf(id)<0) pool.push({id:id, r:p.rating}); }); });
  if(!pool.length) return null;
  const sizes={bronze:3, argent:4, or:5, icone:8};
  const cls=r=>r>87?3:(r>=80?2:(r>=70?1:0));
  const W={bronze:[100,7,0.25,0], argent:[4,50,3,0.08], or:[0.25,8,50,3], icone:[0,1,10,45]}[kind];
  const wOf=r=>W[cls(r)];
  const picked=[]; const p2=pool.slice();
  if(kind==="icone"){
    const n=Math.max(5,Math.min(11,Math.round(8+(R()*2-1)*Math.round(R()*2))));
    const take=(filter)=>{ const cand=p2.filter(filter); if(!cand.length)return false; const x=cand[Math.floor(R()*cand.length)]; picked.push(x.id); p2.splice(p2.indexOf(x),1); return true; };
    const wants=[
      {n:2,s:[1,3],f:x=>x.r<70},
      {n:3,s:[2,4],f:x=>x.r>=70&&x.r<80},
      {n:2,s:[1,3],f:x=>x.r>=80&&x.r<=87},
      {n:1,s:[0,2],f:x=>x.r>87}
    ];
    let budget=n;
    wants.forEach(w=>{ const q=w.s[0]+Math.floor(R()*(w.s[1]-w.s[0]+1)); const k=Math.min(q,budget); for(let i=0;i<k;i++){ if(take(w.f))budget--; else break; } });
    while(picked.length<n && p2.length>0){ let tot=0; const ws=p2.map(x=>{const w2=wOf(x.r);tot+=w2;return w2;}); let t=R()*tot, idx=p2.length-1; for(let i=0;i<p2.length;i++){t-=ws[i];if(t<=0){idx=i;break;}} picked.push(p2[idx].id); p2.splice(idx,1); }
  } else {
  while(picked.length<sizes[kind] && p2.length>0){
    let tot=0; const ws=p2.map(x=>{ const w=wOf(x.r); tot+=w; return w; });
    let t=R()*tot, idx=p2.length-1;
    for(let i=0;i<p2.length;i++){ t-=ws[i]; if(t<=0){ idx=i; break; } }
    picked.push(p2[idx].id); p2.splice(idx,1);
  }
  }
  picked.sort((a,b)=>(pool.find(x=>x.id===a)||{r:0}).r-(pool.find(x=>x.id===b)||{r:0}).r);
  return picked;
}
/* =====  CARRIÈRE MANAGER ===== */
/* =====  STADES RÉELS (nom + couleur tribunes) ===== */
export const STADIUM_OF={
ars:["Emirates Stadium","#EF0107"],mci:["Etihad Stadium","#6CABDD"],liv:["Anfield","#C8102E"],che:["Stamford Bridge","#034694"],mun:["Old Trafford","#DA291C"],tot:["Tottenham Hotspur Stadium","#132257"],new:["St James'Park","#241F20"],avl:["Villa Park","#670E36"],bha:["Amex Stadium","#0057B8"],cov:["Coventry BSA","#4B9CD3"],cry:["Selhurst Park","#1B458F"],eve:["Goodison Park","#003399"],ful:["Craven Cottage","#1A1A1A"],bre:["Gtech Community Stadium","#E30613"],nfo:["City Ground","#DD013F"],bou:["Vitality Stadium","#DA291C"],ips:["Portman Road","#3A64A3"],lee:["Elland Road","#F5F5F5"],sun:["Stadium of Light","#EB172C"],hul:["MKM Stadium","#F5A12D"],
rma:["Santiago Bernabéu","#F2F2F2"],bar:["Estadi Olímpic","#A50044"],atm:["Metropolitano","#CB3524"],ath:["San Mamés","#EE2523"],vil:["La Cerámica","#FFE667"],bet:["Benito Villamarín","#00954C"],rso:["Reale Arena","#0067B1"],val:["Mestalla","#F1BE48"],sev:["Ramón Sánchez-Pizjuán","#D00027"],cel:["Balaídos","#8AC3EE"],ray:["Vallecas","#E53027"],osa:["El Sadar","#0A346F"],rac:["El Sardinero","#00693E"],dep:["Riazor","#0077B8"],mal:["La Rosaleda","#00549F"],get:["Coliseum Alfonso Pérez","#005CA9"],esp:["RCDE Stadium","#0072CE"],ala:["Mendizorroza","#0761AF"],lev:["Ciutat de València","#004FA3"],elc:["Martínez Valero","#00913F"],
int:["San Siro","#0068A8"],mi:["San Siro","#FB090B"],juv:["Allianz Stadium","#1A1A1A"],nap:["Diego A. Maradona","#12A0D7"],ata:["Gewiss Stadium","#1E71B8"],rom:["Stadio Olimpico","#8E1F2F"],laz:["Stadio Olimpico","#87D8F7"],fio:["Artemio Franchi","#592C82"],bol:["Renato Dall'Ara","#1A2F48"],tor:["Olimpico Grande Torino","#7B0A26"],udi:["Bluenergy Stadium","#111111"],gen:["Luigi Ferraris","#B4022A"],cag:["Unipol Domus","#B01B2E"],com:["Giuseppe Sinigaglia","#0B3D91"],par:["Ennio Tardini","#1B3A8C"],lec:["Via del Mare","#EFD510"],sas:["Mapei Stadium","#00A752"],ven:["Pierluigi Penzo","#F26522"],fro:["Benito Stirpe","#F5C400"],mza:["U-Power Stadium","#E2001A"],
bay:["Allianz Arena","#DC052D"],lev2:["BayArena","#E32221"],bvb:["Westfalenstadion","#FDE100"],rbl:["Red Bull Arena","#DD0741"],sge:["Deutsche Bank Park","#111111"],vfb:["MHPArena","#E32219"],wob:["Volkswagen Arena","#00B8A9"],scf:["Europa-Park Stadion","#540008"],m05:["Mewa Arena","#C3141E"],svw:["Weserstadion","#1D9053"],tsg:["PreZero Arena","#1C63B7"],fcu:["An der Alten Försterei","#EB1923"],fca:["WWK Arena","#BA3733"],bmg:["Borussia-Park","#1A1A1A"],hsv:["Volksparkstadion","#005CA9"],koe:["RheinEnergieStadion","#ED1C24"],elv:["Waldstadion","#1B4FA0"],s04:["Arena AufSchalke","#0060A9"],scp:["Home Deluxe Arena","#004E96"],
psg:["Parc des Princes","#004170"],om:["Stade Vélodrome","#2FAEE0"],asm:["Stade Louis-II","#E63946"],lyo:["Groupama Stadium","#DA291C"],losc:["Decathlon Arena","#E01E13"],nic:["Allianz Riviera","#E30613"],rcl:["Stade Bollaert","#FFF200"],ras:["Meinau","#0A2E5C"],srfc:["Roazhon Park","#E23138"],tfc:["Stadium","#582C83"],sb29:["Francis-Le Blé","#DA291C"],hac:["Océane","#5CA8DD"],aja:["Abbé-Deschamps","#005CA9"],sco:["Raymond Kopa","#1A1A1A"],fcl:["Moustoir","#F26F21"],pfc:["Stade Jean-Bouin","#003C71"],tro:["Stade de l'Aube","#005CA9"],lem:["Marie-Marvingt","#E30613"],
boss:["GAB Arena","#F0B429"]};
export function stadiumOf(id){return STADIUM_OF[id]||["Stade championship","#475569"];}
/* =====  CHANTS TYPOUQUES PAR STADE (ambiance foule) ===== */
export const FAN_OF={ars:"North London forever !",mci:"The invisible wall, City !",liv:"You'll never walk alone !",che:"Carefree, all aboard !",mun:"Glory Glory Man United !",tot:"When the Spurs go marching in !",new:"Howay the Toon !",avl:"Villa 'til I die !",bha:"Sussex by the sea !",cov:"Sky Blue Army !",cry:"Glad All Over !",eve:"It's a grand old team !",ful:"Come on you Whites !",bre:"Hey Jude résonne dans le stade !",nfo:"Forest 'til I die !",bou:"Cherry Army, all together now !",ips:"Blue Army, Ipswich !",lee:"Marching on together !",sun:"Ha'way the Lads !",hul:"City 'til we die !",
rma:"¡Hala Madrid y nada más !",bar:"Cant del Barça, tot el camp !",atm:"Quédate en el Atleti !",ath:"Alirón, alirón, alirón !",vil:"Endavant Villarreal !",bet:"¡Viva el Betis manquepierda !",rso:"Aupa Erreala, Real al txuri-urdin !",val:"Xiquets, amunt València !",sev:"Le himno du Sánchez-Pizjuán gronde !",cel:"O Celticista, aupa Celta !",ray:"¡Arriba el Rayo, vamos Rayo !",osa:"Aupa Osasuna, el Sadar rugit !",esp:"Espanyol per sempre !",ala:"Babazorro alè, Alavés !",lev:"Amunt Granota !",elc:"Martians per Elx !",get:"¡Getafe sí, Getafe no !",rac:"Racingu alai, verde banda !",dep:"Depo, cœur de Coruña !",mal:"Boquerones, Málaga !",
int:"Persone come noi, dell'Inter !",mi:"Occasions rossonere au San Siro !",juv:"Storia di un grande amore !",nap:"Napoli è tutto, Naples en fusion !",ata:"Forza Atalanta, la Dea !",rom:"Roma Roma Roma, cœur de la ville !",laz:"Vola Lazio vola !",fio:"O Fiorentina, viola alè !",bol:"Bologna alè, rossoblu !",tor:"Forza Toro, granata !",udi:"Forza Udinese alè !",gen:"Genoa, la plus vieille d'Italie !",cag:"Forza Cagliari, rossoblu !",com:"Como alè, lariani !",par:"Alè Parma, crociati !",lec:"Giallorossi, Lecce alè !",sas:"Neroverde, Sassuolo !",ven:"Arancioneroverde, Venezia !",fro:"Forza Frosinone ciociaro !",mza:"Biancorossi alè, Monza !",
bay:"Stern des Südens, le Bayern rugit !",lev2:"Werkself vor, Leverkusen !",bvb:"Echte Liebe — le mur jaune gronde !",rbl:"Le mur rouge de Leipzig gronde !",sge:"SGE, Eintracht vor !",vfb:"VfB für immer, Stuttgart !",wob:"Grün-weiss alè, Wolfsburg !",scf:"Breisgau, Fribourg alè",m05:"Karnevalsverein, Mainz 05 !",svw:"Grün-Weiss für immer, Werder !",tsg:"Hoffe, 1899 alè !",fcu:"Eisern Union !",fca:"Rot-grün alè, Augsburg",bmg:"Fohlenelf, Borussia !",hsv:"Roter Kragen, HSV !",koe:"Effzeh — Kölle alàaf !",elv:"Eintracht vor, Francfort !",s04:"Blau und Weiss, Schalke !",scp:"SCP alè, Paderborn !",
psg:"Ici c'est Paris ! Allez Paris !",om:"Droit au But — le Virage Nord gronde !",asm:"Daï Monaco, rouge et blanc !",lyo:"Allez l'OL, voix de Lyon",losc:"Allez Lille, les Dogues du Nord !",nic:"Ici Nice, rouge et noir !",rcl:"Lensois de cœur, Sang et Or !",srfc:"Allez Rennes, rouge et noir !",ras:"Allez Racing, ciel et blanc !",tfc:"Toulouse, violet et noir !",sb29:"Allez Brest, les Ty Zefs !",hac:"Le doyan, Le Havre alè",aja:"AJA ! Vaincre ou mourir !",sco:"Sainté, verte et fière !",fcl:"Allez Lorient, les Merlus !",pfc:"Paris FC, bleu et blanc !",tro:"Troyes, aube et bleu !",lem:"Rémois au cœur, champagne !",
boss:"« Narcotic »  — Allez, allez, allez les Girondins !"};
export function fanOf(id){return FAN_OF[id]||"Allez ! Toutes les tribunes sont en feu !";}
export const COIN_PL={W:2000,D:700,L:300};
export const COIN_CUP={W:3000,L:300};
export const CUP_FINAL_BONUS=15000;
export const UCL_ROUNDS=["barrages","8es de finale","quarts de finale","demi-finales","FINALE"];
export const ENAME={ucl:["★","LIGUE DES CHAMPIONS"],uel:["◆","LIGUE EUROPA"],uec:["●","CONFERENCE LEAGUE"]};
export const EGRAD={ucl:"linear-gradient(135deg,#1e3a8a,#4c1d95 60%,#7c3aed)",uel:"linear-gradient(135deg,#7c2d12,#c2410c 60%,#f97316)",uec:"linear-gradient(135deg,#064e3b,#047857 60%,#10b981)"};
export function euroComp(pos,fa,car){return pos<=4?"ucl":(pos<=6||fa)?"uel":(pos===7||car)?"uec":null;}
export const COIN_UCL={GW:5000,GD:1500,GL:500,KW:8000,KL:800};
export const UCL_QUAL_BONUS=10000;
export const UCL_TOP8_BONUS=5000;
export const UCL_FINAL_BONUS=40000;
export const UCL_GDAYS=[2,5,8,11,15,18,21,24];
export const UCL_KDAYS=[[26,0],[29,1],[31,2],[33,3],[36,4]];
export const CAR_ROUNDS=["8es de finale","quarts de finale","demi-finales","FINALE CARABAO CUP"];
export function faRound(cup){ const n=(cup.pool||[]).length; if(n<=2)return "FINALE FA CUP"; if(n<=4)return "demi-finales"; if(n<=8)return "quarts de finale"; if(n<=16)return "8es de finale"; if(n<=32)return "16es de finale"; return "32es de finale"; }
export const CAL_CUPS=[[4,"car"],[9,"car"],[14,"car"],[19,"car"],[7,"fa"],[12,"fa"],[17,"fa"],[22,"fa"],[28,"fa"],[34,"fa"]];
export function shuffle(a){const x=a.slice();for(let i=x.length-1;i>0;i--){const j=Math.floor(R()*(i+1));const t=x[i];x[i]=x[j];x[j]=t;}return x;}
export function mkEntry(){return {p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0};}
export function clampL(x){return Math.max(0.15,Math.min(4,x));}
export function goalsFor(sa,sb){const d=sa-sb;return [poisson(clampL(1.30+d*0.09)),poisson(clampL(1.10-d*0.09))];}
export function bossStr(){const x=xiStrength();return x.n===11?x.avg:0;}
export const DERBY_IDS=["liv","ars","mci","che","tot","new"];
export function derbyIds(lg){
  if(!lg||lg==="PL")return DERBY_IDS;
  return CLUBS.filter(c=>c.lg===lg&&c.id!=="hul").sort((a,b)=>clubStrength(b)-clubStrength(a)).slice(0,6).map(c=>c.id);
}
export const CUP_OF={
  PL:{car:"Carabao Cup",fa:"FA Cup"},
  LL:{car:"Copa del Rey",fa:"Supercopa"},
  SA:{car:"Coppa Italia",fa:"Supercoppa"},
  BU:{car:"DFB-Pokal",fa:"Supercup"},
  L1:{car:"Coupe de France",fa:"Trophée des Champions"}
};
export function cupName(lg,key){ const o=CUP_OF[lg||"PL"]||CUP_OF.PL; return key==="ucl"?ENAME[key][1]:o[key]; }
export const STADIUMS=[
  {n:"GAB Arena",cap:5000,mult:1},
  {n:"GAB Arena II",cap:15000,mult:1.15},
  {n:"GAB Arena III",cap:30000,mult:1.3},
  {n:"GAB ARENA ROYALE",cap:60000,mult:1.5},
  {n:"GAB ARENA GALACTIQUE",cap:110000,mult:1.75}
];
export const STADIUM_COSTS=[0,0,0,0];
export function stadiumMult(l){ return (STADIUMS[l||0]||STADIUMS[0]).mult; }
export const FACILITIES={
  vip:{name:"LOGES VIP",desc:["+750 crédits par match à domicile","+1 500 crédits par match à domicile","+3 000 crédits par match à domicile"],costs:[0,0,0],max:3},
  screen:{name:"ÉCRAN GÉANT",desc:["Agrandit le petit écran : +5 % de primes sur les coupes (Carabao, FA, Europe)","Écran géant complet : +12 % de primes sur les coupes"],costs:[0,0],max:2},
  med:{name:"CENTRE MÉDICAL",desc:["Blessures raccourcies de 1 match","Blessures raccourcies de 2 matchs"],costs:[0,0],max:2},
  pitch:{name:"PELOUSE HYBRIDE",desc:["+0,3 de force d'équipe à domicile","+0,6 de force d'équipe à domicile"],costs:[0,0],max:2},
  roof:{name:"TOITURE",desc:["Agrandit le mini-toit (haut des tribunes) : +5 % de primes à domicile","Toiture moyenne : +10 % de primes à domicile","Grande toiture : +15 % de primes à domicile","Toiture complète : +25 % de primes à domicile","Toiture premium : +30 % de primes à domicile","TOIT BERNABÉU : coque métallique complète + LED — +35 % de primes à domicile"],costs:[0,0,0,0,0,0],max:6}
};
export const STANDS_DEF=[
  {k:"w",name:"TRIBUNE OUEST",per:2000,max:10},
  {k:"e",name:"TRIBUNE EST",per:2000,max:10},
  {k:"n",name:"TRIBUNE NORD",per:1200,max:10},
  {k:"s",name:"TRIBUNE SUD",per:1200,max:10},
  {k:"ne",name:"VIRAGE NORD-EST",per:600,max:10},
  {k:"nw",name:"VIRAGE NORD-OUEST",per:600,max:10},
  {k:"sw",name:"VIRAGE SUD-OUEST",per:600,max:10},
  {k:"se",name:"VIRAGE SUD-EST",per:600,max:10}
];
export function standBaseSplit(cap){ return {w:Math.round(cap*0.26),e:Math.round(cap*0.26),n:Math.round(cap*0.16),s:Math.round(cap*0.16),ne:Math.round(cap*0.04),nw:Math.round(cap*0.04),sw:Math.round(cap*0.04),se:Math.round(cap*0.04)}; }
export function standExtra(ext){ if(!ext||!ext.stands)return 0; const s=ext.stands; return (s.w||0)*2000+(s.e||0)*2000+(s.n||0)*1200+(s.s||0)*1200+(s.ne||0)*600+(s.nw||0)*600+(s.sw||0)*600+(s.se||0)*600; }
export function nameOf(id){return id==="boss"?"FC GAB":clubOf(id).club;}
export function badgeOf(id){return id==="boss"?"★":clubOf(id).badge;}
export function pickScorer(teamId,x){
  let oU=null;try{oU=(JSON.parse(eR())||{}).out||{};}catch(e){}
  let pool=[];
  if(teamId==="boss"){
    const st=loadXIRaw();
    FORMATIONS[st.form].forEach((s,i)=>{const pid=st.slots[i];if(!pid)return;const p=playerById(pid);if(!p)return;if(p.pos==="G")return;if(oU[p.name])return;
      const w=["AC","AD","AG"].indexOf(p.pos)>=0?4:["MO","MC","MD","MG","MDC"].indexOf(p.pos)>=0?2:1;for(let k=0;k<w;k++)pool.push(p.name);});
  }else{
    parseSquad(clubOf(teamId)).forEach(p=>{if(p.pos==="G")return;const w=["AC","AD","AG"].indexOf(p.pos)>=0?4:["MO","MC","MD","MG","MDC"].indexOf(p.pos)>=0?2:1;for(let k=0;k<w;k++)pool.push(p.name);});
  }
  if(x){const f=pool.filter(n=>n!==x);if(f.length)pool=f;}
  if(!pool.length)return "un joueur";
  return pool[Math.floor(R()*pool.length)];
}
export function mkTrs(lg){const LGN=lg||"PL";const pl=CLUBS.filter(c=>c.lg===LGN&&c.id!=="hul").map(c=>c.id).sort((a,b)=>clubStrength(clubOf(b))-clubStrength(clubOf(a)));const out=[];let g=0;while(out.length<10&&g<60){g++;const ai=Math.floor(R()*pl.length);const a=pl[ai];const span=R()<0.7?7:19;const j=Math.max(0,Math.min(pl.length-1,ai+Math.floor((R()*2-1)*span)));const b=pl[j];if(b===a)continue;const ps=parseSquad(clubOf(a)).filter(p=>p.pos!=="G");const p=ps[Math.floor(R()*ps.length)];if(!p)continue;out.push({n:p.name,f:a,t:b,v:Math.max(2,Math.round((p.rating-58)*(p.rating>78?3.5:1)*(0.85+R()*0.3)))});}return out;}
export function newCareer(ec,lg){
  const LGN=lg||"PL";
  const ids=CLUBS.filter(c=>c.lg===LGN&&c.id!=="hul").map(c=>c.id).sort((a,b)=>clubStrength(clubOf(b))-clubStrength(clubOf(a))).slice(0,(LGN==="BU"||LGN==="L1")?17:19);
  const arr=shuffle(["boss"].concat(ids));
  const n=arr.length,first=[],rot=arr.slice();
  for(let r=0;r<n-1;r++){
    const md=[];
    for(let i=0;i<n/2;i++){const a=rot[i],b=rot[n-1-i];md.push(r%2===0?[a,b]:[b,a]);}
    first.push(md);
    rot.splice(1,0,rot.pop());
  }
  const fixtures=first.concat(first.map(md=>md.map(p=>[p[1],p[0]])));
  const table={};arr.forEach(t=>table[t]=mkEntry());
  const others=CLUBS.filter(c=>c.lg==="CH").map(c=>c.id).concat(CLUBS.filter(c=>c.lg==="LO").map(c=>c.id));
  let uclData=null;
  if(ec){
    const off=ec==="ucl"?0:ec==="uel"?35:70;
    let pool=ec==="ucl"?["liv","ars","mci","che","new","tot","bar","rma","atm","ath","vil","bet","nap","int","ata","juv","mi","rom","bay","lev2","bvb","rbl","sge","vfb","scf","psg","om","asm","lyo","losc","mun","avl","laz","bol","rso"].slice():CLUBS.filter(c=>["PL","LL","SA","BU","L1"].indexOf(c.lg)>=0&&c.id!=="hul")
      .map(c=>({id:c.id,s:clubStrength(c)})).sort((a,b)=>b.s-a.s).slice(off,off+35).map(c=>c.id);
    if(ec==="uec")pool=pool.concat(CLUBS.filter(c=>(c.lg==="CH"||c.lg==="LO")&&c.id!=="hul").map(c=>({id:c.id,s:clubStrength(c)})).sort((a,b)=>b.s-a.s).slice(0,35-pool.length).map(c=>c.id));
    const all=ec==="ucl"?["boss"].concat(pool.slice().sort((a,b)=>clubStrength(clubOf(b))-clubStrength(clubOf(a)))):shuffle(["boss"].concat(pool));
    const table={};all.forEach(id=>table[id]=mkEntry());
    const pots=[all.slice(0,9),all.slice(9,18),all.slice(18,27),all.slice(27,36)];
    const bf=[];
    pots.forEach(pot=>{const others=shuffle(pot.filter(x=>x!=="boss"));bf.push(others[0],others[1]);});
    const bossFix=shuffle(bf).map((o,i)=>({opp:o,home:i%2===0}));
    uclData={comp:ec,drawSeen:false,stage:"league",md:0,alive:true,won:false,round:0,teams:all,table:table,bossFix:bossFix,gHistory:[],pool:[],history:[],champion:null,nextDraw:null,leagueDone:false,direct8:[],r16Done:false,bossLeaguePos:0};
  }
  let cups;
  if(LGN==="PL"){
    cups={
      car:{alive:true,round:0,n0:16,fr:3,pool:shuffle(ids.slice()).slice(0,7).concat(shuffle(others).slice(0,8)),won:false},
      fa:{alive:true,round:0,n0:64,fr:5,pool:shuffle(ids.slice()).concat(shuffle(others)),won:false},
      ucl:uclData
    };
  }else{
    cups={
      car:{alive:true,round:0,n0:16,fr:3,pool:shuffle(["boss"].concat(shuffle(ids.slice()).slice(0,15))),won:false},
      fa:{alive:true,round:0,n0:4,fr:2,pool:shuffle(["boss"].concat(ids.slice(0,3))),won:false},
      ucl:uclData
    };
  }
  const ND=fixtures.length;
  const sc=function(d){return Math.max(2,Math.min(ND,Math.round(d*ND/38)));};
  const cal=[];
  for(let d=1;d<=ND;d++){cal.push({comp:"pl",day:d});CAL_CUPS.filter(c=>c[0]===d).forEach(c=>cal.push({comp:c[1]}));
    if(uclData){const gd=UCL_GDAYS.map(sc).indexOf(d);if(gd>=0)cal.push({comp:"ucl",kind:"g",md:gd});const kd=UCL_KDAYS.filter(x=>sc(x[0])===d)[0];if(kd)cal.push({comp:"ucl",kind:"k",rnd:kd[1]});}}
  return {lg:LGN,fixtures:fixtures,table:table,cups:cups,cal:cal,calIdx:0,log:[],lastMd:null,done:false,prizeTaken:false,tr:mkTrs(LGN)};
}
export function nextMatch(c){let i=c.calIdx;while(i<c.cal.length){const m=c.cal[i];if(m.comp==="pl")return {idx:i,m:m};if(m.comp==="ucl"){const u=c.cups.ucl;if(u&&u.alive&&((m.kind==="g"&&u.stage==="league")||(m.kind==="k"&&u.round===m.rnd)))return {idx:i,m:m};}else if(c.cups[m.comp].alive)return {idx:i,m:m};i++;}return null;}
export function englishPool(ids){ const ok=ids.filter(id=>id!=="boss"&&(()=>{const c=clubOf(id);return c&&(c.lg==="PL"||c.lg==="CH"||c.lg==="LO");})()); if(ok.length)return ok; return CLUBS.filter(c=>c.lg==="CH").map(c=>c.id); }
export function plOpp(c,day){const md=c.fixtures[day-1]||[["boss","ars"]];const t=md.find(p=>p&&(p[0]==="boss"||p[1]==="boss"))||["boss","ars"];return t[0]==="boss"?{opp:t[1],home:true}:{opp:t[0],home:false};}
export function plRepair(c){return null;}
export function sortTable(tb){return Object.keys(tb).map(id=>({id:id,e:tb[id],gd:tb[id].gf-tb[id].ga})).sort((a,b)=>b.e.pts-a.e.pts||b.gd-a.gd||b.e.gf-a.e.gf);}
export function updEntry(t,gf,ga){t.p++;t.gf+=gf;t.ga+=ga;if(gf>ga){t.w++;t.pts+=3;}else if(gf===ga){t.d++;t.pts+=1;}else t.l++;}
export function predrawCup(cup){
  if(!cup||!cup.alive||cup.won||cup.nextDraw)return;
  const others=(cup.pool||[]).filter(x=>x!=="boss");
  if(!others.length)return;
  const arr=shuffle(others.slice());
  const pairs=[["boss",arr.shift()]];
  for(let i=0;i+1<arr.length;i+=2)pairs.push([arr[i],arr[i+1]]);
  if(arr.length%2===1)pairs.push([arr[arr.length-1]]);
  cup.nextDraw={round:cup.round,pairs:pairs};
}
export function bossDrawOpp(cup){
  if(!cup||!cup.nextDraw||cup.nextDraw.round!==cup.round)return null;
  const p=cup.nextDraw.pairs.find(x=>x[0]==="boss"||x[1]==="boss");
  if(!p||p.length<2)return null;
  return p[0]==="boss"?p[1]:p[0];
}
export function simCupRound(c,key,userWin,opp){
  const cup=c.cups[key];
  const winners=[];
  if(!cup.history)cup.history=[];
  const roundRes=[];
  const nd=(cup.nextDraw&&cup.nextDraw.round===cup.round)?cup.nextDraw.pairs:null;
  if(nd){
    nd.forEach(p=>{
      if(p.length<2){winners.push(p[0]);return;}
      const A=p[0],B=p[1];
      if(A==="boss"||B==="boss"){const h=A==="boss"?A:B,a=A==="boss"?B:A;const wb=userWin?h:a;if(winners.indexOf(wb)<0)winners.push(wb);roundRes.push({h:h,a:a,gh:userWin?1:0,ga:userWin?0:1,w:wb});}
      else{const gg=goalsFor(clubStrength(clubOf(A)),clubStrength(clubOf(B)));let w;let sc;
        if(gg[0]===gg[1]){w=(R()<0.5?A:B);sc=(w===A?[gg[0]+1,gg[1]]:[gg[0],gg[1]+1]);}else{w=(gg[0]>gg[1]?A:B);sc=gg;}
        winners.push(w);roundRes.push({h:A,a:B,gh:sc[0],ga:sc[1],w:w});}
    });
  }else{
    const rest=shuffle(cup.pool.filter(x=>x!=="boss"&&x!==opp));
    for(let i=0;i+1<rest.length;i+=2){const A=rest[i],B=rest[i+1];const gg=goalsFor(clubStrength(clubOf(A)),clubStrength(clubOf(B)));let w;let sc;
      if(gg[0]===gg[1]){w=(R()<0.5?A:B);sc=(w===A?[gg[0]+1,gg[1]]:[gg[0],gg[1]+1]);}else{w=(gg[0]>gg[1]?A:B);sc=gg;}
      winners.push(w);roundRes.push({h:A,a:B,gh:sc[0],ga:sc[1],w:w});}
    if(rest.length%2===1)winners.push(rest[rest.length-1]);
    if(opp){const wb2=userWin?"boss":opp;if(winners.indexOf(wb2)<0)winners.push(wb2);roundRes.push({h:"boss",a:opp,gh:userWin?1:0,ga:userWin?0:1,w:wb2});}
  }
  cup.nextDraw=null;
  cup.history.push(roundRes);
  if(userWin&&winners.indexOf("boss")<0)winners.push("boss");
  cup.pool=winners;cup.round++;
  if(cup.pool.length===1)cup.champion=cup.pool[0];
  if(!userWin)cup.alive=false;
}
export function backfillCup(c,key){
  const cup=c.cups[key];
  const LGN=c.lg||"PL";
  const nm=cupName(LGN,key);
  const his=(c.log||[]).filter(l=>l.label&&l.label.indexOf(nm)>=0);
  const E=his.length;
  if(!E)return false;
  if(cup.history&&cup.history.length>=E)return false;
  if(cup.round<E)return false;
  if(!cup.alive&&cup.round!==E)return false;
  if(!cup.alive&&cup.won)return false;
  const allPool=(LGN==="PL"?CLUBS.filter(x=>x.id!=="hul"&&(x.lg==="PL"||x.lg==="CH"||x.lg==="LO")):CLUBS.filter(x=>x.id!=="hul"&&x.lg===LGN)).map(x=>x.id);
  const used=new Set(cup.pool.slice());if(cup.alive)used.add("boss");
  const L=cup.history?cup.history.length:0;
  let S=cup.pool.slice();
  const rounds=[];
  for(let r=E-1;r>=L;r--){
    const m=his[r];
    if(!m||!m.opp)return false;
    const won=m.r==="W"||(m.r==="D"&&m.pens==="W");
    const bossRes={h:"boss",a:m.opp,gh:m.gm,ga:m.go,w:won?"boss":m.opp};
    const othersWinners=S.filter(x=>x!=="boss"&&x!==m.opp);
    const res=[bossRes];const losers=[];
    othersWinners.forEach(w=>{
      const cand=allPool.filter(id=>!used.has(id));
      if(!cand.length)return;
      const l=cand[Math.floor(R()*cand.length)];
      used.add(l);losers.push(l);
      const gg=goalsFor(clubStrength(clubOf(w)),clubStrength(clubOf(l)));
      res.push({h:w,a:l,gh:gg[0],ga:gg[1],w:w});
    });
    if(won)used.add(m.opp);
    rounds.push(res);
    S=S.concat(losers).concat(won?[m.opp]:["boss"]);
  }
  rounds.reverse();
  cup.history=(cup.history||[]).concat(rounds);
  return true;
}
export function sanitizeCup(c,key){
  const cup=c.cups[key]; if(!cup||cup.won)return false;
  const START_N=cup.n0||16;
  const MAXR=cup.fr||3;
  const LGN=c.lg||"PL";
  const okId=id=>{ if(id==="boss")return true; const x=CLUBS.find(cl=>cl.id===id); if(!x||x.id==="hul")return false; if(LGN==="PL")return x.lg==="PL"||x.lg==="CH"||x.lg==="LO"; return x.lg===LGN; };
  let pool=cup.pool.filter(okId);
  pool=[...new Set(pool)];
  if(cup.alive&&!pool.includes("boss"))pool.push("boss");
  const target=Math.max(2,START_N>>Math.min(cup.round,MAXR));
  const src=(LGN==="PL"?CLUBS.filter(x=>x.id!=="hul"&&(x.lg==="PL"||x.lg==="CH"||x.lg==="LO")):CLUBS.filter(x=>x.id!=="hul"&&x.lg===LGN)).map(x=>x.id);
  while(pool.length>target){const i=pool.findIndex(id=>id!=="boss");if(i<0)break;pool.splice(i,1);}
  while(pool.length<target){const cand=src.filter(id=>!pool.includes(id));if(!cand.length)break;pool.push(cand[Math.floor(R()*cand.length)]);}
  if(JSON.stringify(pool)!==JSON.stringify(cup.pool)){cup.pool=pool;return true;}
  return false;
}
export function syncCupRounds(c){
  let changed=false;
  ["car","fa"].forEach(key=>{
    const cup=c.cups[key];
    if(!cup||cup.won)return;
    if(sanitizeCup(c,key))changed=true;
    if(backfillCup(c,key))changed=true;
    while(!cup.alive&&cup.round<(cup.fr||3)&&cup.pool.length>1){ simCupRound(c,key,false,null); changed=true; }
    if(cup.pool.length===1&&!cup.champion){cup.champion=cup.pool[0];changed=true;}
    if(cup.alive&&!cup.nextDraw&&cup.pool.length>1){ predrawCup(cup); changed=true; }
    if(!cup.alive&&cup.nextDraw){ cup.nextDraw=null; changed=true; }
  });
  return changed?c:null;
}
export function uclGroupOpp(u,mdI){
  const bf=u.bossFix&&u.bossFix[mdI];
  if(bf)return bf;
  return {opp:((u.teams||[]).filter(x=>x!=="boss")[0]||"rma"),home:true};
}
export function uclSimList(c,ids){
  const rest=shuffle(ids.slice());const res=[];
  for(let i=0;i+1<rest.length;i+=2){const A=rest[i],B=rest[i+1];const gg=goalsFor(clubStrength(clubOf(A)),clubStrength(clubOf(B)));let w;let sc;
    if(gg[0]===gg[1]){w=(R()<0.5?A:B);sc=(w===A?[gg[0]+1,gg[1]]:[gg[0],gg[1]+1]);}else{w=(gg[0]>gg[1]?A:B);sc=gg;}
    res.push({h:A,a:B,gh:sc[0],ga:sc[1],w:w});}
  if(rest.length%2===1)res.push({h:rest[rest.length-1],a:rest[rest.length-1],gh:0,ga:0,w:rest[rest.length-1]});
  return res;
}
export function uclFix(u,mdI){
  u.gFix=u.gFix||[];
  if(u.gFix[mdI])return u.gFix[mdI];
  const r2=shuffle((u.teams||[]).filter(x=>x!=="boss"&&x!==((u.bossFix||[])[mdI]||{}).opp));
  const pp=[];for(let i=0;i+1<r2.length;i+=2)pp.push([r2[i],r2[i+1]]);
  u.gFix[mdI]=pp;return pp;
}
export function uclSimOthers(c){
  const u=c.cups.ucl;if(!u||u.stage!=="league")return null;
  const mdI=u.md;
  const res=uclFix(u,mdI).map(pr=>{const A=pr[0],B=pr[1];const gg=goalsFor(clubStrength(clubOf(A)),clubStrength(clubOf(B)));let w;let sc;
    if(gg[0]===gg[1]){w=(R()<0.5?A:B);sc=(w===A?[gg[0]+1,gg[1]]:[gg[0],gg[1]+1]);}else{w=(gg[0]>gg[1]?A:B);sc=gg;}
    updEntry(u.table[A],sc[0],sc[1]);updEntry(u.table[B],sc[1],sc[0]);
    return {h:A,a:B,gh:sc[0],ga:sc[1],w:w};});
  u.gHistory.push({md:mdI+1,res:res});
  u.md++;
  if(u.md>=8){
    const st=sortTable(u.table);
    const top8=st.slice(0,8).map(r=>r.id);
    const mid=st.slice(8,24).map(r=>r.id);
    u.direct8=top8;u.leagueDone=true;u.stage="ko";
    const bp=st.findIndex(r=>r.id==="boss")+1;u.bossLeaguePos=bp;
    if(bp<=8){
      const bar=uclSimList(c,mid);u.history.push(bar);
      u.pool=top8.concat(bar.map(m=>m.w));u.r16Done=true;u.round=1;u.alive=true;predrawCup(u);
      return {top8:true};
    }else if(bp<=24){
      u.round=0;u.alive=true;u.pool=mid.slice();predrawCup(u);
      return {top24:true};
    }else{
      u.round=0;u.alive=false;u.pool=mid.slice();
      return {out:true};
    }
  }
  return null;
}
export function uclSimRound(c){
  const u=c.cups.ucl;if(!u||u.champion)return false;
  if(u.round===0&&!u.r16Done){const bar=uclSimList(c,u.pool.slice());u.history.push(bar);u.pool=u.direct8.concat(bar.map(m=>m.w));u.r16Done=true;u.round=1;return true;}
  if(!u.r16Done){u.pool=u.direct8.concat(u.pool);u.r16Done=true;}
  const res=uclSimList(c,u.pool.slice());u.history.push(res);u.pool=res.map(m=>m.w);u.round++;
  if(u.pool.length===1)u.champion=u.pool[0];
  return true;
}
export function syncUcl(c){
  const u=c.cups.ucl;if(!u||!u.leagueDone||u.alive||u.champion)return false;
  let ch=false;
  while(!u.champion){ if(!uclSimRound(c))break; ch=true; }
  return ch;
}
export function grantUclMid(c){
  try{
    const nb=c.cal.slice(0,c.calIdx).filter(m=>m.comp==="ucl").length;
    const base=c.cal.filter(m=>m.comp!=="ucl");
    const rem=base.slice(c.calIdx-nb).filter(m=>m.comp==="pl").map(m=>m.day);
    if(rem.length<13)return false;
    const lg=rem.slice(0,8),ko=rem.slice(-5);
    const t=newCareer("ucl");c.cups.ucl=t.cups.ucl;
    const out=[];let md=0,rn=0;const lgD={},koD={};lg.forEach(d=>lgD[d]=1);ko.forEach(d=>koD[d]=1);
    base.forEach(m=>{out.push(m);if(m.comp==="pl"){if(lgD[m.day])out.push({comp:"ucl",kind:"g",md:md++});if(koD[m.day])out.push({comp:"ucl",kind:"k",rnd:rn++});}});
    c.cal=out;c.calIdx=c.calIdx-nb;return true;
  }catch(e){return false;}
}