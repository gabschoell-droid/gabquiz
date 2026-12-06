// components/Stadium — GAB Arena : stade 3D temps réel (Three.js), zones cliquables
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { STADIUMS, FACILITIES, STANDS_DEF, standExtra, standBaseSplit } from "../game/engine.js";
import { Coin } from "./Shop.jsx";

const PX=11, PZ=17; // demi-terrain
const ROWS=8, DEPTH=1.15, WALL=1.5;
const ZNAMES={"stand-n":"TRIBUNE NORD","stand-s":"TRIBUNE SUD","stand-e":"TRIBUNE EST","stand-w":"TRIBUNE OUEST","stand-ne":"VIRAGE NORD-EST","stand-nw":"VIRAGE NORD-OUEST","stand-sw":"VIRAGE SUD-OUEST","stand-se":"VIRAGE SUD-EST",vip:"LOGES VIP",screen:"ÉCRAN GÉANT",med:"CENTRE MÉDICAL",pitch:"PELOUSE",roof:"TOITURE"};
const ROAD_AXES=[Math.PI/8,Math.PI/8+Math.PI/2,Math.PI/8+Math.PI,Math.PI/8+Math.PI*1.5]; // routes d'accès + passages piétons
const EXTRA_AXES=[3*Math.PI/8,3*Math.PI/8+Math.PI/2,3*Math.PI/8+Math.PI,3*Math.PI/8+Math.PI*1.5]; // parkings supplémentaires
const ALL_AXES=ROAD_AXES.concat(EXTRA_AXES);

function tex(w,h,fn){
  const c=document.createElement("canvas"); c.width=w; c.height=h;
  fn(c.getContext("2d"),w,h);
  const t=new THREE.CanvasTexture(c); t.anisotropy=8; t.colorSpace=THREE.SRGBColorSpace;
  return t;
}
function pitchTex(){
  return tex(512,768,(g,w,h)=>{
    g.fillStyle="#0c8440"; g.fillRect(0,0,w,h);
    for(let i=0;i<16;i++){ if(i%2){ g.fillStyle="rgba(255,255,255,.05)"; g.fillRect(0,i*h/16,w,h/16); } }
    for(let i=0;i<900;i++){ g.fillStyle="rgba(0,0,0,.06)"; g.fillRect(Math.random()*w,Math.random()*h,2,2); }
    g.strokeStyle="rgba(255,255,255,.95)"; g.lineWidth=4;
    g.strokeRect(10,10,w-20,h-20);
    g.beginPath(); g.moveTo(10,h/2); g.lineTo(w-10,h/2); g.stroke();
    g.beginPath(); g.arc(w/2,h/2,72,0,Math.PI*2); g.stroke();
    g.fillStyle="#fff"; g.beginPath(); g.arc(w/2,h/2,5,0,Math.PI*2); g.fill();
    const sw=w*0.64, sh=h*0.17, gw=w*0.30, gh=h*0.055;
    g.strokeRect(w/2-sw/2,10,sw,sh); g.strokeRect(w/2-sw/2,h-10-sh,sw,sh);
    g.strokeRect(w/2-gw/2,10,gw,gh); g.strokeRect(w/2-gw/2,h-10-gh,gw,gh);
    g.beginPath(); g.arc(w/2,10+sh*0.7,4,0,Math.PI*2); g.fill();
    g.beginPath(); g.arc(w/2,h-10-sh*0.3,4,0,Math.PI*2); g.fill();
    g.beginPath(); g.arc(w/2,10+sh*0.7,52,0.14*Math.PI,0.86*Math.PI); g.stroke();
    g.beginPath(); g.arc(w/2,h-10-sh*0.3,52,1.14*Math.PI,1.86*Math.PI); g.stroke();
    [[10,10,0],[w-10,10,.5],[10,h-10,1.5],[w-10,h-10,Math.PI]].forEach(p=>{ g.beginPath(); g.arc(p[0],p[1],14,p[3],p[3]+Math.PI/2); g.stroke(); });
  });
}
function windowsTex(seed){
  return tex(64,128,(g,w,h)=>{
    g.fillStyle="#0b1120"; g.fillRect(0,0,w,h);
    for(let y=6;y<h-4;y+=9){
      for(let x=5;x<w-4;x+=11){
        if(((x*7+y*13+seed)%11)<4){ g.fillStyle=((x+y)%3)?"#fde68a":"#93c5fd"; g.globalAlpha=.5+((x*3+y)%5)*.1; }
        else{ g.fillStyle="#1e293b"; g.globalAlpha=1; }
        g.fillRect(x,y,6,4); g.globalAlpha=1;
      }
    }
  });
}
function screenTex(){
  return tex(512,192,(g,w,h)=>{
    g.fillStyle="#060b28"; g.fillRect(0,0,w,h);
    g.fillStyle="#38bdf8"; g.font="900 62px Arial"; g.textAlign="center";
    g.shadowColor="#38bdf8"; g.shadowBlur=24; g.fillText("GAB 2 - 1",w/2,82);
    g.shadowBlur=0; g.fillStyle="#fde68a"; g.font="900 32px Arial"; g.fillText("73' · FC GAB ARENA",w/2,142);
  });
}
function ledTex(){
  return tex(1024,96,(g,w,h)=>{
    g.fillStyle="#04060d"; g.fillRect(0,0,w,h);
    g.textBaseline="middle"; g.font="900 44px Arial";
    g.fillStyle="#fde68a"; g.shadowColor="#fbbf24"; g.shadowBlur=22;
    g.fillText("★ GAB ARENA ★",40,h/2);
    g.fillStyle="#7dd3fc"; g.shadowColor="#38bdf8";
    g.fillText("FC GAB 2 - 1",640,h/2);
  });
}
function gateTex(){
  return tex(256,64,(g,w,h)=>{
    g.fillStyle="#04060d"; g.fillRect(0,0,w,h);
    g.textAlign="center"; g.textBaseline="middle";
    g.fillStyle="#fbbf24"; g.font="900 30px Arial"; g.shadowColor="#fbbf24"; g.shadowBlur=14;
    g.fillText("ENTRÉE",w/2,h/2-8);
    g.shadowBlur=0; g.fillStyle="#fde68a"; g.font="900 15px Arial";
    g.fillText("GAB ARENA",w/2,h/2+18);
  });
}
function glowTex(){
  return tex(256,256,(g,w,h)=>{
    const r=g.createRadialGradient(w/2,h/2,10,w/2,h/2,w/2);
    r.addColorStop(0,"rgba(251,191,36,.28)"); r.addColorStop(1,"rgba(251,191,36,0)");
    g.fillStyle=r; g.fillRect(0,0,w,h);
  });
}
let TEXCACHE=null;
function getTextures(){
  if(!TEXCACHE){
    TEXCACHE={pitch:pitchTex(),win:[windowsTex(0),windowsTex(1),windowsTex(2),windowsTex(3)],screen:screenTex(),led:ledTex(),glow:glowTex(),gate:gateTex()};
    Object.keys(TEXCACHE).forEach(k=>{ const v=TEXCACHE[k]; if(Array.isArray(v)) v.forEach(t=>t.userData.keep=1); else v.userData.keep=1; });
  }
  return TEXCACHE;
}

// fusion de petits meshes statiques en un seul par matière : divise les draw calls
function mergeGeos(list){
  const pos=[],nor=[],uv=[],idx=[]; let off=0;
  list.forEach(it=>{
    const gg=it.geo.clone(); gg.applyMatrix4(it.m);
    const p=gg.attributes.position, n=gg.attributes.normal, u=gg.attributes.uv;
    const pa=p.array, na=n?n.array:null, ua=u?u.array:null;
    for(let i=0;i<pa.length;i++) pos.push(pa[i]);
    if(na) for(let i=0;i<na.length;i++) nor.push(na[i]);
    if(ua) for(let i=0;i<ua.length;i++) uv.push(ua[i]);
    const ind=gg.index;
    if(ind){ const ia=ind.array; for(let i=0;i<ia.length;i++) idx.push(ia[i]+off); }
    else{ for(let i=0;i<p.count;i++) idx.push(i+off); }
    off+=p.count; gg.dispose();
  });
  const geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
  if(nor.length) geo.setAttribute("normal",new THREE.Float32BufferAttribute(nor,3));
  if(uv.length) geo.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
  geo.setIndex(idx);
  return geo;
}
function collapseGroup(g){
  g.updateMatrixWorld(true);
  const buckets=new Map(), kill=[];
  g.children.forEach(o=>{
    if(o.isMesh&&!o.isInstancedMesh&&!o.userData.zone){
      const m=o.material;
      const sig=[m.map?m.map.uuid:"0",m.color?m.color.getHexString():"",m.emissive?m.emissive.getHexString():"",m.emissiveIntensity||0,m.metalness||0,m.roughness||0,m.side,m.transparent,m.opacity].join("|");
      let b=buckets.get(sig);
      if(!b){ b={mat:m,list:[]}; buckets.set(sig,b); }
      b.list.push({geo:o.geometry,m:o.matrixWorld});
      o.userData.keepMat=m; o.userData.bMat=b.mat;
      kill.push(o);
    }
  });
  buckets.forEach(b=>{
    const mesh=new THREE.Mesh(mergeGeos(b.list),b.mat);
    mesh.matrixAutoUpdate=false;
    g.add(mesh);
  });
  kill.forEach(o=>{
    g.remove(o);
    o.geometry.dispose();
    if(o.material!==o.userData.bMat) o.material.dispose();
  });
}

export function StadiumCanvas({ lvl, ext, sel, onPick, onHover, apiRef }){
  const wrapRef=useRef(null);
  const camRef=useRef({az:0,el:0.95,r:70});
  const nowCamRef=useRef({az:0,el:0.95,r:70});
  const selRef=useRef(sel); selRef.current=sel;
  const pulseRef=useRef(true);
  const onPickRef=useRef(onPick); onPickRef.current=onPick;
  const onHoverRef=useRef(onHover); onHoverRef.current=onHover;
  useEffect(()=>{ pulseRef.current=true; },[sel]);

  const rendererRef=useRef(null);
  const cameraRef=useRef(null);
  const sceneRef=useRef(null);
  const dynRef=useRef(null);
  const pickRef=useRef([]);
  const targetRef=useRef(new THREE.Vector3(0,2.5,0));
  const dirtyRef=useRef(true);
  const pickDirtyRef=useRef(false);
  const pdownRef=useRef(null);
  const hoveredRef=useRef(null);
  const mouseRef=useRef(new THREE.Vector2(-2,-2));
  const walkersRef=useRef(null);
  const carsRef=useRef(null);

  useEffect(()=>{
    const wrap=wrapRef.current;
    if(!wrap) return null;
    let renderer=null;
    try{ renderer=new THREE.WebGLRenderer({antialias:true}); }catch(e){ return null; }
    rendererRef.current=renderer;
    renderer.setPixelRatio(Math.min(1.5,window.devicePixelRatio||1));
    renderer.setSize(wrap.clientWidth||600, wrap.clientHeight||520);
    wrap.appendChild(renderer.domElement);
    const camera=new THREE.PerspectiveCamera(40,(wrap.clientWidth||1)/(wrap.clientHeight||1),0.5,600);
    cameraRef.current=camera;
    const ray=new THREE.Raycaster();
    const cam=camRef.current, nowCam=nowCamRef.current;
    const dom=renderer.domElement;
    function pick(){
      if(!sceneRef.current) return null;
      ray.setFromCamera(mouseRef.current,camera);
      const hits=ray.intersectObjects(pickRef.current,false);
      return hits.length?hits[0].object.userData.zone:null;
    }
    function applyHl(){
      pickRef.current.forEach(m=>{
        const z=m.userData.zone;
        const want=(selRef.current===z)?0.5:(hoveredRef.current===z?0.3:(m.userData.baseEI||0));
        if(m.material.emissiveIntensity!==want) m.material.emissiveIntensity=want;
      });
    }
    function onDown(e){
      const r=dom.getBoundingClientRect();
      mouseRef.current.set(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);
      pdownRef.current={x:e.clientX,y:e.clientY,az:cam.az,el:cam.el,moved:false};
      dirtyRef.current=true;
      try{dom.setPointerCapture(e.pointerId);}catch(err){}
    }
    function onMove(e){
      const r=dom.getBoundingClientRect();
      mouseRef.current.set(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);
      if(pdownRef.current){
        const dx=e.clientX-pdownRef.current.x, dy=e.clientY-pdownRef.current.y;
        if(Math.abs(dx)+Math.abs(dy)>5) pdownRef.current.moved=true;
        cam.az=pdownRef.current.az-dx*0.0062;
        cam.el=Math.max(0.05,Math.min(1.42,pdownRef.current.el+dy*0.0045));
        dirtyRef.current=true;
      }else pickDirtyRef.current=true;
    }
    function onUp(){
      if(pdownRef.current&&!pdownRef.current.moved){ const z=pick(); if(z&&onPickRef.current) onPickRef.current(z); }
      pdownRef.current=null; pickDirtyRef.current=true;
    }
    function onLeave(){ mouseRef.current.set(-2,-2); pickDirtyRef.current=true; }
    function onWheel(e){ e.preventDefault(); cam.r=Math.max(9,Math.min(185,cam.r+e.deltaY*0.05)); dirtyRef.current=true; }
    if(apiRef) apiRef.current={go:function(a,e2,r2,fov){ cam.az=a; cam.el=e2; cam.r=r2; camera.fov=fov||40; camera.updateProjectionMatrix(); dirtyRef.current=true; }};
    dom.style.touchAction="none";
    dom.style.cursor="grab";
    dom.addEventListener("pointerdown",onDown);
    dom.addEventListener("pointermove",onMove);
    dom.addEventListener("pointerup",onUp);
    dom.addEventListener("pointerleave",onLeave);
    dom.addEventListener("wheel",onWheel,{passive:false});
    let raf=0, lastT=performance.now();
    function loop(){
      raf=requestAnimationFrame(loop);
      const t=performance.now(); const dt=Math.min(0.05,(t-lastT)/1000)||0.016; lastT=t;
      const k=1-Math.exp(-dt*11);
      if(Math.abs(cam.az-nowCam.az)>0.0006||Math.abs(cam.el-nowCam.el)>0.0006||Math.abs(cam.r-nowCam.r)>0.06){
        nowCam.az+=(cam.az-nowCam.az)*k; nowCam.el+=(cam.el-nowCam.el)*k; nowCam.r+=(cam.r-nowCam.r)*k;
        dirtyRef.current=true;
      }else{ nowCam.az=cam.az; nowCam.el=cam.el; nowCam.r=cam.r; }
      if(sceneRef.current&&sceneRef.current.fog){
        const fd=0.0072*Math.max(0.06,Math.min(1,70/nowCam.r));
        if(Math.abs(sceneRef.current.fog.density-fd)>0.00008){ sceneRef.current.fog.density=fd; dirtyRef.current=true; }
      }
      if(pickDirtyRef.current&&!pdownRef.current){
        pickDirtyRef.current=false;
        const z=pick();
        if(z!==hoveredRef.current){ hoveredRef.current=z; dirtyRef.current=true; if(onHoverRef.current) onHoverRef.current(z?ZNAMES[z]:null); }
        const c2=hoveredRef.current?"pointer":"grab";
        if(dom.style.cursor!==c2) dom.style.cursor=c2;
      }
      // passants qui convergent vers les entrées du stade (nombre selon la taille du stade)
      const W=walkersRef.current;
      if(W&&sceneRef.current){
        const tt2=performance.now()/1000;
        const act=W.nActive||W.n;
        for(let q=0;q<W.crossAct.length;q++) W.crossAct[q]=0;
        const m4=new THREE.Matrix4();
        for(let i=0;i<W.n;i++){
          if(i>=act){ m4.makeScale(0,0,0); W.torso.setMatrixAt(i,m4); W.legs.setMatrixAt(i,m4); W.head.setMatrixAt(i,m4); continue; }
          const o=i*3;
          const ph0=W.meta[o+1];
          // attend sur le trottoir si une voiture approche du passage piéton (pas de passerelle)
          let wait=false;
          if(carsRef.current&&!W.bridge&&W.meta[o]>53&&W.meta[o]<=55.2){
            const cL=carsRef.current.list;
            for(let q2=0;q2<cL.length;q2++){
              const cc2=cL[q2];
              if(cc2.lane>=60) continue;
              let d=(cc2.dir>0)?(ph0-cc2.a):(cc2.a-ph0);
              d=((d%(Math.PI*2))+Math.PI*2)%(Math.PI*2);
              if(d<0.16&&cc2.v>0.006){ wait=true; break; }
            }
          }
          // allure naturelle : la vitesse module avec la foulée, parfois un arrêt pour regarder
          let sp=W.meta[o+2]*(0.78+0.4*Math.sin(tt2*0.9+W.phz[i]*1.3));
          if(!wait&&(W.meta[o]<45.8||W.meta[o]>54.5)&&Math.sin(tt2*0.33+W.phz[i]*2.1)>0.94) sp=0;
          let r=W.meta[o]-(wait?0:sp*dt);
          let ph=ph0;
          if(W.bridge&&r<=58&&r>55.4){ // file le long du terre-plein extérieur vers le pont de son entrée
            const ciB=(Math.round(ph/(Math.PI/2))&3);
            const cardB=ciB*(Math.PI/2);
            const sdB=(ph>=cardB)?1:-1;
            const tgt=cardB+sdB*0.067;
            let dd=tgt-ph; while(dd>Math.PI)dd-=Math.PI*2; while(dd<-Math.PI)dd+=Math.PI*2;
            if(Math.abs(dd)>0.012){ ph+=dd*Math.min(1,dt*0.3); r=55.1; }
          }
          if(r<=46&&r>38){ // après le passage piéton : file vers l'entrée du tunnel
            const tg=(Math.round(ph/(Math.PI/2))&3)*(Math.PI/2);
            let d=tg-ph; while(d>Math.PI)d-=Math.PI*2; while(d<-Math.PI)d+=Math.PI*2;
            ph+=d*dt*0.9;
          }
          if(!W.bridge&&r>46.5&&r<53.5){ // en train de traverser la route : occupe le passage piéton
            let k=0,bd=9;
            for(let q=0;q<ALL_AXES.length;q++){ const dd=Math.abs(ph-ALL_AXES[q]); if(dd<bd){bd=dd;k=q;} }
            if(bd<0.3) W.crossAct[k]++;
          }
          if(!W.bridge&&r>46.5&&r<53.5&&carsRef.current){ // jamais dans le couloir d'une voiture en mouvement
            const cL=carsRef.current.list;
            for(let q2=0;q2<cL.length;q2++){
              const cc2=cL[q2];
              if(cc2.lane>=60) continue;
              let d=Math.abs(cc2.a-ph); d=Math.min(d,Math.PI*2-d);
              if(d<0.04&&Math.abs(r-cc2.lane)<1.6&&cc2.v>0.004){ r=W.meta[o]; wait=true; break; }
            }
          }
          const ci=(Math.round(ph/(Math.PI/2))&3);
          const vr=(W.endR&&W.endR[ci])||((ci===1||ci===3)?23.4:29.4);
          if(r<vr){ // franchi le porche du stade : repart d'un parking par le couloir routier
            r=58+Math.random()*38;
            ph=ALL_AXES[Math.floor(Math.random()*ALL_AXES.length)]+(Math.random()-0.5)*0.05;
            W.meta[o+2]=1.1+Math.random()*1.7; W.phz[i]=Math.random()*6.28;
          }
          W.meta[o]=r; W.meta[o+1]=ph;
          // chacun sa lane d'allée + balancement latéral de la marche
          const lat=(((i*53)%97)/97-0.5)*1.3+Math.sin(tt2*3.1+W.phz[i])*0.06;
          const bob=(sp>0.05)?Math.abs(Math.sin(tt2*7+W.phz[i]))*0.07:0.015;
          // passerelle : la hauteur suit les escaliers puis le tablier
          let hgl=0;
          if(W.bridge){
            if(r>43.06&&r<44.5) hgl=(r-43.06)*1.0417;
            else if(r>=44.5&&r<=53.4) hgl=3.0;
            else if(r>53.4&&r<55.96) hgl=3.0-(r-53.4)*1.0417;
          }
          const xx=Math.cos(ph)*r-Math.sin(ph)*lat;
          const zz=Math.sin(ph)*r+Math.cos(ph)*lat;
          m4.makeRotationY(-(ph+Math.PI/2)+Math.sin(tt2*1.5+W.phz[i])*0.05);
          m4.setPosition(xx,0.78+bob+hgl,zz); W.torso.setMatrixAt(i,m4);
          m4.setPosition(xx,0.26+hgl,zz); W.legs.setMatrixAt(i,m4);
          m4.setPosition(xx,1.26+bob+hgl,zz); W.head.setMatrixAt(i,m4);
        }
        W.torso.instanceMatrix.needsUpdate=true;
        W.legs.instanceMatrix.needsUpdate=true;
        W.head.instanceMatrix.needsUpdate=true;
        dirtyRef.current=true;
      }
      // circulation : suivi pare-choc, passages piétons, tours entre avenues et périphérique
      const CR=carsRef.current;
      if(CR&&sceneRef.current){
        const ca=(walkersRef.current&&walkersRef.current.crossAct)||null;
        const CARDS=[0,Math.PI/2,Math.PI,Math.PI*1.5];
        for(let i=CR.list.length-1;i>=0;i--){
          const c=CR.list[i];
          // sortie éventuelle du rond vers une avenue (direction bâtiments)
          if(c.lane<60) for(let q=0;q<4;q++){
            let d=((CARDS[q]-c.a)*c.dir)%(Math.PI*2); if(d<0)d+=Math.PI*2;
            if(d<0.05){
              if(c.lastExit===undefined||Math.abs(c.lastExit-CARDS[q])>0.1){
                c.lastExit=CARDS[q];
                if(Math.random()<0.16){
                  let free=true;
                  if(CR.rd) for(let q2=0;q2<CR.rd.length;q2++){
                    const o3=CR.rd[q2];
                    if(o3.phi!==CARDS[q]||o3.v<=0) continue;
                    if(o3.r<56){ free=false; break; }
                  }
                  if(free){
                    CR.rd.push({m:c.m,phi:CARDS[q],off:1.15+(Math.random()-0.5)*0.25,r:50.3,v:2+Math.random()*1.3,turned:false});
                    CR.list.splice(i,1);
                    c.m=undefined;
                  }
                }
              }
              break;
            }
          }
          if(!c.m) continue;
          // anti-collision : distance minimale inviolable, sinon régulation sur la voiture de devant
          let cruise=c.cruise;
          for(let q=0;q<CR.list.length;q++){
            const o2=CR.list[q];
            if(o2===c||o2.lane!==c.lane) continue;
            let g=((o2.a-c.a)*c.dir)%(Math.PI*2); if(g<0)g+=Math.PI*2;
            if(g<0.10) cruise=0;
            else if(g<0.5) cruise=Math.min(cruise,Math.max(o2.v*0.92,g*0.3));
          }
          // arrêt au passage piéton occupé
          let stop=false;
          if(ca&&c.lane<60) for(let q=0;q<ca.length;q++){
            let d=(c.dir>0)?(ALL_AXES[q]-c.a):(c.a-ALL_AXES[q]);
            d=((d%(Math.PI*2))+Math.PI*2)%(Math.PI*2);
            if(ca[q]>0&&d<0.15){ stop=true; break; }
          }
          c.v+=((stop?0:cruise)-c.v)*Math.min(1,dt*(stop?6:2.2));
          c.a+=c.dir*c.v*dt;
          c.m.position.x=Math.cos(c.a)*c.lane;
          c.m.position.z=Math.sin(c.a)*c.lane;
          c.m.rotation.y=-c.a+(c.dir<0?Math.PI:0);
        }
        if(CR.rd) for(let i2=CR.rd.length-1;i2>=0;i2--){
          const c=CR.rd[i2];
          // arrivée depuis les bâtiments : tourne parfois sur la grande route ronde
          if(c.v<0&&c.r<=51.2&&!c.turned){
            c.turned=true;
            const roll=Math.random();
            if(roll<0.65){
              const toRight=(roll<0.52);
              const laneN=toRight?52:48.4;
              const dirN=toRight?-1:1;
              let free=true;
              for(let q2=0;q2<CR.list.length;q2++){
                const o3=CR.list[q2];
                if(o3.lane!==laneN) continue;
                let gg=Math.abs(o3.a-c.phi); gg=Math.min(gg,Math.PI*2-gg);
                if(gg<0.16){ free=false; break; }
              }
              if(free){
                CR.list.push({m:c.m,a:c.phi+((toRight)?-0.06:0.06),dir:dirN,cruise:0.05+Math.random()*0.04,v:0.02,lane:laneN});
                CR.rd.splice(i2,1);
                continue;
              }
            }
          }
          // priorité aux carrefours : cède aux voitures de la périphérique et du boulevard, même arrêtées
          let stop2=false;
          for(let q=0;q<CR.list.length&&!stop2;q++){
            const rc2=CR.list[q];
            const onRing=(c.r>46.2&&c.r<53.8&&rc2.lane<60);
            const onBlvd=(c.r>95.6&&c.r<102.9&&rc2.lane>=60);
            if(!onRing&&!onBlvd) continue;
            let d=Math.abs(rc2.a-c.phi); d=Math.min(d,Math.PI*2-d);
            if(d<(onRing?0.12:0.09)){ stop2=true; break; }
          }
          // pare-choc : suit la voiture de devant sur la même avenue
          for(let q=0;q<CR.rd.length&&!stop2;q++){
            const o2=CR.rd[q];
            if(o2===c||o2.phi!==c.phi) continue;
            const ecart=(o2.r-c.r)*Math.sign(c.v);
            if(ecart>0&&ecart<2.6) stop2=true;
          }
          if(!stop2) c.r+=c.v*dt;
          if(c.r>112){ c.r=112; c.v=-Math.abs(c.v); c.off=-1.15+(Math.random()-0.5)*0.25; c.turned=false; }
          else if(c.r<52.95){ c.r=112; c.v=-Math.abs(c.v); c.off=-1.15+(Math.random()-0.5)*0.25; c.turned=false; }
          const uo=Math.cos(c.phi), wo=Math.sin(c.phi);
          c.m.position.x=c.r*uo-c.off*wo;
          c.m.position.z=c.r*wo+c.off*uo;
          c.m.rotation.y=Math.PI/2-c.phi+(c.v<0?Math.PI:0);
        }
      }
      if(pulseRef.current){ pulseRef.current=false; dirtyRef.current=true; }
      if(!dirtyRef.current||!sceneRef.current) return;
      dirtyRef.current=false;
      applyHl();
      const target=targetRef.current;
      const ce=Math.cos(nowCam.el), se=Math.sin(nowCam.el);
      camera.position.set(target.x+nowCam.r*se*Math.sin(nowCam.az),target.y+nowCam.r*ce,target.z+nowCam.r*se*Math.cos(nowCam.az));
      camera.lookAt(target);
      renderer.render(sceneRef.current,camera);
    }
    loop();
    const ro=new ResizeObserver(()=>{ try{ const w=wrap.clientWidth,h=wrap.clientHeight; if(w&&h){ renderer.setSize(w,h); camera.aspect=w/h; camera.updateProjectionMatrix(); dirtyRef.current=true; } }catch(e){} });
    ro.observe(wrap);
    return ()=>{
      cancelAnimationFrame(raf);
      ro.disconnect();
      dom.removeEventListener("pointerdown",onDown);
      dom.removeEventListener("pointermove",onMove);
      dom.removeEventListener("pointerup",onUp);
      dom.removeEventListener("pointerleave",onLeave);
      dom.removeEventListener("wheel",onWheel);
      renderer.dispose();
      if(apiRef) apiRef.current=null;
      if(sceneRef.current){
        sceneRef.current.traverse(o=>{ if(o.geometry) o.geometry.dispose(); if(o.material){ (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{ if(m.map&&!m.map.userData.keep) m.map.dispose(); m.dispose(); }); } });
        sceneRef.current=null;
        dynRef.current=null;
        walkersRef.current=null;
        carsRef.current=null;
      }
      if(dom.parentNode===wrap) wrap.removeChild(dom);
    };
  },[]);

  useEffect(()=>{
    const first=!dynRef.current;
    const scene=first?new THREE.Scene():sceneRef.current;
    const sLv=(ext&&ext.stands)||{};
    const HB=6.5+lvl*1.5, HI=1.1;
    const KEYS8=["n","s","e","w","ne","nw","sw","se"];
    const TIER=!!(ext&&ext.tier2)&&KEYS8.every(k=>((sLv[k]||0)>=5));
    const HofL=k=>HB+Math.min((sLv[k]||0),5)*HI;
    const HofT=k=>WALL+HofL(k)+((TIER)?(1.6+WALL+3.2+Math.max(0,((sLv[k]||0)-5))*HI):0);
    // tunnels : toujours raccordés à 100 % de la porte au stade (E/W plus longs que N/S)
    const edgeNS=TIER?33.4:29.2;
    const edgeEW=TIER?27.4:23.2;
    const gold=new THREE.Color(0xfbbf24);
    function makeZone(mesh,zone,baseEI){
      mesh.userData.zone=zone; mesh.userData.baseEI=baseEI||0;
      if(mesh.material.emissive&&mesh.material.emissive.getHex()===0) mesh.material.emissive=gold;
      return mesh;
    }
    function collectZones(g){
      const zs=[];
      g.traverse(o=>{ if(o.userData&&o.userData.zone) zs.push(o); });
      g.userData.zones=zs;
      return g;
    }
    function removeG(g){
      if(!g) return;
      scene.remove(g);
      g.traverse(o=>{ if(o.geometry) o.geometry.dispose(); if(o.material){ (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{ if(m.map&&!m.map.userData.keep) m.map.dispose(); m.dispose(); }); } });
    }
    function refreshPicks(){
      const d=dynRef.current; if(!d) return;
      const arr=(d.staticZones||[]).slice();
      [d.roofG,d.screenG,d.vipG].concat(Object.keys(d.secs).map(k=>d.secs[k])).forEach(g=>{ if(g&&g.userData.zones) arr.push.apply(arr,g.userData.zones); });
      pickRef.current=arr;
    }
    if(first){
      scene.background=new THREE.Color(0x020617);
      scene.fog=new THREE.FogExp2(0x0a142e,0.0072);
      sceneRef.current=scene;
      scene.add(new THREE.HemisphereLight(0x9db9ff,0x0a1024,0.9));
      scene.add(new THREE.AmbientLight(0x22304d,0.7));
      const dir=new THREE.DirectionalLight(0xcfdcff,1.15); dir.position.set(28,52,18); scene.add(dir);
    }

    if(first){
      dynRef.current={secs:{},roofG:null,screenG:null,vipG:null,carpetG:null,tunnelG:null,bridgeG:null,plazaG:null,parkedG:null,staticZones:[],lastExt:null,lastLvl:lvl,lastTier:TIER};
    // ---------- SOL / VILLE ----------
    const ground=new THREE.Mesh(new THREE.CircleGeometry(132,72),new THREE.MeshStandardMaterial({color:0x0d1326,roughness:1}));
    ground.rotation.x=-Math.PI/2; scene.add(ground);
    const glow=new THREE.Mesh(new THREE.PlaneGeometry(130,130),new THREE.MeshBasicMaterial({map:getTextures().glow,transparent:true,depthWrite:false}));
    glow.rotation.x=-Math.PI/2; glow.position.y=0.02; scene.add(glow);
    for(let i=0;i<90;i++){
      const a=i/90*Math.PI*2;
      let nearG=false, nearL=false;
      [0,Math.PI/2,Math.PI,Math.PI*1.5].forEach(ax=>{ let d=Math.abs(a-ax); d=Math.min(d,Math.PI*2-d); if(d<0.14) nearG=true; });
      ALL_AXES.forEach(ax=>{ let d=Math.abs(a-ax); d=Math.min(d,Math.PI*2-d); if(d<0.09) nearL=true; });
      if(nearG||nearL) continue;
      const r=(i%2)?76+((i*37)%9):102+((i*53)%26), bw=4+((i*29)%6), bd=4+((i*13)%7), bh=7+((i*7)%30);
      const wt=getTextures().win[i%4];
      const b=new THREE.Mesh(new THREE.BoxGeometry(bw,bh,bd),new THREE.MeshStandardMaterial({color:0x141c34,map:wt,emissive:0xffffff,emissiveMap:wt,emissiveIntensity:.6,roughness:.9}));
      b.position.set(Math.cos(a)*r,bh/2,Math.sin(a)*r); scene.add(b);
    }
    const moon=new THREE.Mesh(new THREE.SphereGeometry(2.6,16,16),new THREE.MeshBasicMaterial({color:0xe8eef8}));
    moon.position.set(52,38,-78); scene.add(moon);
    {
      const pos=[],n=420;
      for(let i=0;i<n;i++){ const th=Math.random()*Math.PI*2, ph=Math.random()*0.42+0.12, R=300;
        pos.push(R*Math.sin(ph)*Math.cos(th),R*Math.cos(ph),R*Math.sin(ph)*Math.sin(th)); }
      const sg=new THREE.BufferGeometry(); sg.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
      scene.add(new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,transparent:true,opacity:.75})));
    }

    // ---------- EXTÉRIEUR : parvis, routes, parkings, entrées, passants ----------
    {
      const extG=new THREE.Group();
      const put=(m,phi,r,lx,lz,y)=>{ m.position.set((r+lz)*Math.cos(phi)-lx*Math.sin(phi),y,(r+lz)*Math.sin(phi)+lx*Math.cos(phi)); extG.add(m); return m; };
      const M=(geo,mat,ry)=>{ const m=new THREE.Mesh(geo,mat); if(ry) m.rotation.y=ry; return m; };
      const RYt=phi=>-(phi+Math.PI/2); // box alignée tangentielle (long axe X)
      const RYr=phi=>(Math.PI/2-phi);  // box alignée radiale (long axe Z)
      const paveM=new THREE.MeshStandardMaterial({color:0x25304c,roughness:.9});
      const roadM=new THREE.MeshStandardMaterial({color:0x121826,roughness:.95});
      const lotM=new THREE.MeshStandardMaterial({color:0x141a28,roughness:.95});
      const lineM=new THREE.MeshStandardMaterial({color:0x8a93a3,roughness:.7});
      const dashM=new THREE.MeshStandardMaterial({color:0x9aa3b5,roughness:.7});
      const concM=new THREE.MeshStandardMaterial({color:0xe2e8f0,roughness:.4,metalness:.2});
      const darkM=new THREE.MeshStandardMaterial({color:0x1e293b,roughness:.7});
      const lampM=new THREE.MeshStandardMaterial({color:0x334155,roughness:.6});
      const bulbM=new THREE.MeshStandardMaterial({color:0xffe8a3,emissive:0xffe8a3,emissiveIntensity:1.4});
      const trunkM=new THREE.MeshStandardMaterial({color:0x5b4636,roughness:1});
      const leafM=new THREE.MeshStandardMaterial({color:0x2f7d4f,roughness:1});
      const bgateM=new THREE.MeshStandardMaterial({color:0x04060d,emissive:0xffffff,emissiveMap:getTextures().gate,emissiveIntensity:1.5,roughness:.5});
      const glowM=new THREE.MeshStandardMaterial({color:0xf59e0b,emissive:0xfbbf24,emissiveIntensity:1.2});
      const soffitM=new THREE.MeshStandardMaterial({color:0xfde68a,emissive:0xfbbf24,emissiveIntensity:1.3,roughness:.4});
      const glassM=new THREE.MeshStandardMaterial({color:0x101827,roughness:.2,metalness:.6});
      // parvis piéton + route périphérique
      [[34,45,paveM,0.04],[47.5,53,roadM,0.05],[47.28,47.5,lineM,0.07],[52.98,53.2,lineM,0.07]].forEach(rg=>{
        const m=new THREE.Mesh(new THREE.RingGeometry(rg[0],rg[1],80),rg[2]); m.rotation.x=-Math.PI/2; m.position.y=rg[3]; extG.add(m);
      });
      for(let k=0;k<48;k++){ const a2=k/48*Math.PI*2; put(M(new THREE.BoxGeometry(1.7,0.02,0.14),dashM,RYt(a2)),a2,50.2,0,0,0.07); }
      // boulevard périphérique extérieur (au-delà des parkings)
      [[96,102,roadM,0.05],[95.72,95.98,lineM,0.07],[102.02,102.28,lineM,0.07]].forEach(rg=>{
        const m=new THREE.Mesh(new THREE.RingGeometry(rg[0],rg[1],96),rg[2]); m.rotation.x=-Math.PI/2; m.position.y=rg[3]; extG.add(m);
      });
      for(let k=0;k<64;k++){ const a2=k/64*Math.PI*2; put(M(new THREE.BoxGeometry(1.9,0.02,0.14),dashM,RYt(a2)),a2,99,0,0,0.07); }
      // avenues cardinales (dans l'axe des portes, du parvis jusqu'au boulevard)
      [0,Math.PI/2,Math.PI,Math.PI*1.5].forEach(phi=>{
        put(M(new THREE.BoxGeometry(4.4,0.05,55),roadM,RYr(phi)),phi,72.5,0,0,0.05);
        for(let k2=0;k2<10;k2++) put(M(new THREE.BoxGeometry(0.14,0.02,1.9),dashM,RYr(phi)),phi,56+k2*4.3,0,0,0.07);
        // prolongement en rue de ville entre les immeubles
        put(M(new THREE.BoxGeometry(4.4,0.05,12),roadM,RYr(phi)),phi,108,0,0,0.05);
        for(let k2=0;k2<3;k2++) put(M(new THREE.BoxGeometry(0.14,0.02,1.9),dashM,RYr(phi)),phi,103.8+k2*3.7,0,0,0.055);
      });
      // routes d'accès + parkings (4 axes)
      // routes d'accès + parkings (8 axes dont 4 prolongés vers la ville)
      ALL_AXES.forEach(phi=>{
        put(M(new THREE.BoxGeometry(4.4,0.05,13.4),roadM,RYr(phi)),phi,51.3,0,0,0.06);
        put(M(new THREE.BoxGeometry(26,0.05,18.5),lotM,RYr(phi)),phi,67.3,0,0,0.06);
        put(M(new THREE.BoxGeometry(4.4,0.05,20),roadM,RYr(phi)),phi,86,0,0,0.06);
        for(let k2=0;k2<7;k2++) put(M(new THREE.BoxGeometry(0.14,0.02,2.2),dashM,RYr(phi)),phi,77.6+k2*2.9,0,0,0.07);
        // feux tricolores de part et d'autre de la route
        [-1,1].forEach(sd=>{
          const lit=Math.random();
          put(M(new THREE.CylinderGeometry(0.07,0.09,3.4,8),lampM),phi,(sd>0?46.5:53.75),sd*3.1,0,1.7);
          put(M(new THREE.BoxGeometry(0.34,0.95,0.3),darkM),phi,(sd>0?46.5:53.75),sd*3.1,0,3.85);
          [[0xf87171,"#ff2222",0.36],[0xf59e0b,"#ffaa22",0.66],[0x4ade80,"#22ff66",0.96]].forEach((sl,li)=>{
            const on=(lit<0.33&&li===0)||(lit>=0.33&&lit<0.66&&li===1)||(lit>=0.66&&li===2);
            put(M(new THREE.SphereGeometry(0.11,8,8),new THREE.MeshStandardMaterial({color:sl[0],emissive:new THREE.Color(sl[1]),emissiveIntensity:on?2.2:0.15})),phi,(sd>0?46.5:53.75),sd*3.1,0,4.15-0.3*(li-1));
          });
        });
        [-1,1].forEach(row=>{
          for(let k2=0;k2<=10;k2++) put(M(new THREE.BoxGeometry(0.12,0.03,5.4),lineM,RYr(phi)),phi,67.3,(k2-5)*2.6,row*4.6,0.1);
        });
        [-1,1].forEach(sd=>{ // lampadaires du parking
          put(M(new THREE.CylinderGeometry(0.08,0.12,4.6,8),lampM),phi,67.3,sd*10.5,-6,2.3);
          put(M(new THREE.BoxGeometry(0.5,0.25,0.5),bulbM),phi,67.3,sd*10.5,-6,4.7);
        });
      });
      // 4 portes d'entrée (face à chaque tribune)
      [0,Math.PI/2,Math.PI,Math.PI*1.5].forEach(phi=>{
        [-1,1].forEach(sd=> put(M(new THREE.BoxGeometry(0.55,4,0.55),concM),phi,37.6,sd*2.7,0,2));
        put(M(new THREE.BoxGeometry(6.6,0.95,0.25),bgateM,RYt(phi)),phi,37.6,0,0,4.2);
        put(M(new THREE.BoxGeometry(6.4,0.04,1.5),glowM,RYt(phi)),phi,37,0,0,0.07);
        [-1,1].forEach(sd=> put(M(new THREE.BoxGeometry(2.6,1.1,0.7),darkM,RYr(phi)),phi,36.3,sd*3.6,0,0.55));
      });
      // stadiers en gilet orange devant chaque porte
      const vestM=new THREE.MeshStandardMaterial({color:0xf97316,roughness:.7,emissive:0x7c2d12,emissiveIntensity:.3});
      const legsM=new THREE.MeshStandardMaterial({color:0x1e293b,roughness:.8});
      const headM=new THREE.MeshStandardMaterial({color:0xe8c39e,roughness:.9});
      [0,Math.PI/2,Math.PI,Math.PI*1.5].forEach(phi=>{
        [-1,1].forEach(sd=>{
          const P2s=(lx,lz)=>[(36.6+lz)*Math.cos(phi)-lx*Math.sin(phi),(36.6+lz)*Math.sin(phi)+lx*Math.cos(phi)];
          [-1,1].forEach(sd2=>{
            const q=P2s(sd*1.9,sd2*0.9);
            const tg=new THREE.Mesh(new THREE.BoxGeometry(0.42,0.72,0.26),vestM); tg.position.set(q[0],1.12,q[1]); tg.rotation.y=Math.PI/2-phi; extG.add(tg);
            const lg=new THREE.Mesh(new THREE.BoxGeometry(0.36,0.55,0.22),legsM); lg.position.set(q[0],0.32,q[1]); lg.rotation.y=Math.PI/2-phi; extG.add(lg);
            const hd=new THREE.Mesh(new THREE.SphereGeometry(0.155,8,8),headM); hd.position.set(q[0],1.7,q[1]); extG.add(hd);
          });
        });
      });
      // arbres sur le parvis + lampadaires de la route
      for(let k=0;k<12;k++){
        const a2=k/12*Math.PI*2+Math.PI/12, rx=Math.cos(a2)*43.6, rz=Math.sin(a2)*43.6;
        const tw=new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.22,1.5,6),trunkM); tw.position.set(rx,0.78,rz); extG.add(tw);
        const lf=new THREE.Mesh(new THREE.IcosahedronGeometry(1.25,0),leafM); lf.position.set(rx,2.35,rz); extG.add(lf);
      }
      for(let k=0;k<16;k++){
        const a2=k/16*Math.PI*2+Math.PI/16, rx=Math.cos(a2)*47.2, rz=Math.sin(a2)*47.2;
        const p=new THREE.Mesh(new THREE.CylinderGeometry(0.08,0.12,4.6,8),lampM); p.position.set(rx,2.3,rz); extG.add(p);
        const b=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.25,0.5),bulbM); b.position.set(rx,4.7,rz); extG.add(b);
      }
      // lignes Stop avant chaque passage piéton
      ALL_AXES.forEach(phi=>{
        [-0.16,0.16].forEach(oang=>{
          const a2=phi+oang;
          put(M(new THREE.BoxGeometry(4.1,0.02,0.42),lineM,RYt(a2)),a2,50.25,0,0,0.095);
        });
      });
      // bancs avec supporters assis sur le parvis
      const seatM=new THREE.MeshStandardMaterial({color:0x5b4636,roughness:.9});
      const COP2s=[0xfbbf24,0x38bdf8,0xf87171,0xa3e635];
      for(let k=0;k<8;k++){
        const a2=Math.PI/8+k*Math.PI/4, ryb=-(a2+Math.PI/2);
        const bx=Math.cos(a2)*42.6, bz=Math.sin(a2)*42.6;
        const b1=new THREE.Mesh(new THREE.BoxGeometry(2.3,0.16,0.62),seatM); b1.position.set(bx,0.55,bz); b1.rotation.y=ryb; extG.add(b1);
        const b2=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.55,0.62),seatM); b2.position.set(bx*1.014,0.9,bz*1.014); b2.rotation.y=ryb; extG.add(b2);
        if(k%3!==2){
          const tg2=new THREE.Mesh(new THREE.BoxGeometry(0.44,0.64,0.3),new THREE.MeshStandardMaterial({color:COP2s[k%4],roughness:.85}));
          tg2.position.set(bx*0.996,1.02,bz*0.996); tg2.rotation.y=ryb; extG.add(tg2);
          const hd2=new THREE.Mesh(new THREE.SphereGeometry(0.155,7,6),new THREE.MeshStandardMaterial({color:0xe8c39e,roughness:.9}));
          hd2.position.set(bx*0.996,1.5,bz*0.996); extG.add(hd2);
        }
      }
      // lampadaires et arbres le long des avenues (au-delà des passerelles du rang 2)
      [0,Math.PI/2,Math.PI,Math.PI*1.5].forEach(phi=>{
        for(let k=0;k<5;k++){
          const rr=56+k*10.4;
          const sd2=((k%2)*2-1)*5.6;
          const px=rr*Math.cos(phi)-sd2*Math.sin(phi), pz2=rr*Math.sin(phi)+sd2*Math.cos(phi);
          const p=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.11,4.6,8),lampM); p.position.set(px,2.3,pz2); extG.add(p);
          const b=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.25,0.5),bulbM); b.position.set(px,4.7,pz2); extG.add(b);
          const sd3=-sd2*1.32;
          const tx0=rr*Math.cos(phi)-sd3*Math.sin(phi), tz0=rr*Math.sin(phi)+sd3*Math.cos(phi);
          const tw=new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.22,1.5,6),trunkM); tw.position.set(tx0,0.78,tz0); extG.add(tw);
          const lf=new THREE.Mesh(new THREE.IcosahedronGeometry(1.25,0),leafM); lf.position.set(tx0,2.35,tz0); extG.add(lf);
        }
      });
      collapseGroup(extG);
      scene.add(extG);
      // passants : vraies silhouettes (jambes + torse + tête), rendu instancié
      {
        const n=300;
        const COP=[0xfbbf24,0x38bdf8,0xf87171,0xa3e635,0xe2e8f0,0xd97706,0x7dd3fc,0xf472b6,0xa78bfa,0x34d399];
        const SKIN=[0xf1c27d,0xe8c39e,0xc68642,0x8d5524];
        const meta=new Float32Array(n*3), phz=new Float32Array(n);
        const legs=new THREE.InstancedMesh(new THREE.BoxGeometry(0.34,0.52,0.24),new THREE.MeshStandardMaterial({roughness:.85}),n);
        const torso=new THREE.InstancedMesh(new THREE.BoxGeometry(0.4,0.62,0.27),new THREE.MeshStandardMaterial({roughness:.8}),n);
        const head=new THREE.InstancedMesh(new THREE.SphereGeometry(0.155,7,6),new THREE.MeshStandardMaterial({roughness:.7}),n);
        [legs,torso,head].forEach(im=>{ im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled=false; });
        const cLegs=new THREE.Color(0x1e293b);
        for(let i=0;i<n;i++){
          const r=58+Math.random()*38, a2=ALL_AXES[Math.floor(Math.random()*ALL_AXES.length)]+(Math.random()-0.5)*0.05;
          meta[i*3]=r; meta[i*3+1]=a2; meta[i*3+2]=1.1+Math.random()*1.7; phz[i]=Math.random()*6.28;
          legs.setColorAt(i,cLegs);
          torso.setColorAt(i,new THREE.Color(COP[Math.floor(Math.random()*COP.length)]));
          head.setColorAt(i,new THREE.Color(SKIN[Math.floor(Math.random()*SKIN.length)]));
        }
        scene.add(legs); scene.add(torso); scene.add(head);
        walkersRef.current={n,meta,phz,torso,legs,head,nActive:Math.round(n*0.3),crossAct:new Array(ALL_AXES.length).fill(0)};
      }
      // voitures qui circulent (périphérique + boulevard extérieur + avenues)
      {
        const cg=new THREE.Group(), list=[], rd=[];
        const CC=[0xe2e8f0,0x1f2937,0xb91c1c,0xf59e0b,0x0e7490,0x475569,0x166534,0x2563eb];
        const mkCar=(bus)=>{
          const body=new THREE.Mesh(bus?new THREE.BoxGeometry(2,1.05,7):new THREE.BoxGeometry(1.7,0.7,3.8),new THREE.MeshStandardMaterial({color:bus?0xf1f5f9:CC[Math.floor(Math.random()*CC.length)],roughness:.4,metalness:.4}));
          const roof=new THREE.Mesh(bus?new THREE.BoxGeometry(1.82,0.45,4.4):new THREE.BoxGeometry(1.5,0.55,1.95),glassM);
          roof.position.set(0,bus?0.78:0.62,bus?0.3:0.15); body.add(roof);
          body.position.y=bus?0.56:0.5; cg.add(body); return body;
        };
        for(let i=0;i<12;i++) list.push({m:mkCar(i%6===0),a:Math.random()*Math.PI*2,dir:(i%2?1:-1),cruise:0.05+Math.random()*0.05,v:0.05,lane:(i%2)?48.4:52});
        for(let i=0;i<12;i++) list.push({m:mkCar(i%6===3),a:Math.random()*Math.PI*2,dir:(i%2?1:-1),cruise:0.022+Math.random()*0.02,v:0.03,lane:(i%2)?97.6:100.9});
        [0,Math.PI/2,Math.PI,Math.PI*1.5].forEach(phi=>{
          [1,-1].forEach(dir2=>{ // conduite à droite : extérieur si on sort, intérieur si on entre
            const off=(dir2>0?1.15:-1.15)+(Math.random()-0.5)*0.25;
            rd.push({m:mkCar(Math.random()<0.15),phi,off,r:48+Math.random()*48,v:dir2*(1.9+Math.random()*1.3)});
          });
        });
        scene.add(cg);
        carsRef.current={list,rd};
      }
    }

    // ---------- TERRAIN ----------
    const pitch=new THREE.Mesh(new THREE.PlaneGeometry(PX*2,PZ*2),new THREE.MeshStandardMaterial({map:getTextures().pitch,roughness:.95}));
    pitch.rotation.x=-Math.PI/2; pitch.position.y=0.04; scene.add(pitch); dynRef.current.staticZones.push(makeZone(pitch,"pitch",0.02));
    const apron=new THREE.Mesh(new THREE.PlaneGeometry(PX*2+6,PZ*2+6),new THREE.MeshStandardMaterial({color:0x0a3d22,roughness:1}));
    apron.rotation.x=-Math.PI/2; apron.position.y=0.01; scene.add(apron);

    // buts
    [-PZ,PZ].forEach(zs=>{
      const gg=new THREE.Group();
      const postM=new THREE.MeshStandardMaterial({color:0xf8fafc,roughness:.4});
      [[-2,0],[2,0]].forEach(p=>{ const post=new THREE.Mesh(new THREE.BoxGeometry(0.14,1.35,0.14),postM); post.position.set(p[0],0.68,0); gg.add(post); });
      const bar=new THREE.Mesh(new THREE.BoxGeometry(4.14,0.14,0.14),postM); bar.position.set(0,1.35,0); gg.add(bar);
      const net=new THREE.Mesh(new THREE.PlaneGeometry(4,1.35),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.16,side:THREE.DoubleSide}));
      net.position.set(0,0.68,-0.7); gg.add(net);
      gg.position.set(0,0.04,zs+(zs<0?0.7:-0.7)); if(zs>0) gg.rotation.y=Math.PI;
      scene.add(gg);
    });
    // drapeaux de corner
    [[-PX,-PZ],[PX,-PZ],[-PX,PZ],[PX,PZ]].forEach(p=>{
      const g=new THREE.Group();
      g.add(new THREE.Mesh(new THREE.BoxGeometry(0.07,1.3,0.07),new THREE.MeshStandardMaterial({color:0xe2e8f0})));
      const fl=new THREE.Mesh(new THREE.PlaneGeometry(0.55,0.3),new THREE.MeshBasicMaterial({color:0xfbbf24,side:THREE.DoubleSide}));
      fl.position.set(0.3,1.12,0); g.add(fl);
      g.position.set(p[0],0.65,p[1]); scene.add(g);
    });
    }

    // ---------- GRADINS : reconstruits par clé (instantané à l'achat) ----------
    function stairGeo(len,H){
      const rise=H/ROWS, pts=[new THREE.Vector2(0,0),new THREE.Vector2(0,WALL)];
      for(let i=0;i<ROWS;i++){
        pts.push(new THREE.Vector2(i*DEPTH,WALL+(i+1)*rise));
        pts.push(new THREE.Vector2((i+1)*DEPTH,WALL+(i+1)*rise));
      }
      pts.push(new THREE.Vector2(ROWS*DEPTH,0));
      return new THREE.ExtrudeGeometry(new THREE.Shape(pts),{depth:len,bevelEnabled:false});
    }
    const RC=4, CSEG=10, DA=Math.PI/(2*CSEG);
    const secFlat=[
      {k:"n",zone:"stand-n",skey:"n",corner:false,len:19,pos:[-9.5,-19.5],ry:Math.PI/2,H:HofT("n")},
      {k:"s",zone:"stand-s",skey:"s",corner:false,len:19,pos:[9.5,19.5],ry:-Math.PI/2,H:HofT("s")},
      {k:"e",zone:"stand-e",skey:"e",corner:false,len:31,pos:[13.5,-15.5],ry:0,H:HofT("e")},
      {k:"w",zone:"stand-w",skey:"w",corner:false,len:31,pos:[-13.5,15.5],ry:Math.PI,H:HofT("w")}
    ];
    [["ne",9.5,-15.5,-Math.PI/2],["nw",-9.5,-15.5,Math.PI],["sw",-9.5,15.5,Math.PI/2],["se",9.5,15.5,0]].forEach(c=>{
      for(let j=0;j<CSEG;j++){
        const a=c[3]+j*DA;
        const am=(j===0)?a:((j===CSEG-1)?(a+DA):(a+DA/2));
        secFlat.push({k:c[0],zone:"stand-"+c[0],skey:c[0],corner:true,idx:j,len:RC*DA+((j>0&&j<CSEG-1)?1.7:-0.03),H:HofT(c[0]),pos:[c[1]+Math.cos(a)*RC,c[2]+Math.sin(a)*RC],ry:-am});
      }
    });
    const palette=[0xfbbf24,0x38bdf8,0xf87171,0xa3e635,0xe2e8f0,0x94a3b8];
    const CORNERS=[["ne",9.5,-15.5,-Math.PI/2],["nw",-9.5,-15.5,Math.PI],["sw",-9.5,15.5,Math.PI/2],["se",9.5,15.5,0]];
    function sweepGeo(c,H,u0){
      const NA=22, a0=c[3]-0.05, a1=c[3]+Math.PI/2+0.05;
      const rise=H/ROWS, prof=[[0,0],[0,WALL]];
      for(let i=0;i<ROWS;i++){ prof.push([i*DEPTH,WALL+(i+1)*rise]); prof.push([(i+1)*DEPTH,WALL+(i+1)*rise]); }
      prof.push([ROWS*DEPTH,0]);
      const NP=prof.length, pos=[], idx=[];
      for(let k=0;k<=NA;k++){
        const a=a0+(a1-a0)*k/NA;
        for(let p=0;p<NP;p++){
          pos.push(c[1]+(RC+u0+prof[p][0])*Math.cos(a), prof[p][1], c[2]+(RC+u0+prof[p][0])*Math.sin(a));
        }
      }
      for(let k=0;k<NA;k++){
        for(let p=0;p<NP-1;p++){
          const i0=k*NP+p, i1=i0+1, i2=(k+1)*NP+p, i3=i2+1;
          idx.push(i0,i1,i2, i1,i3,i2);
        }
      }
      const geo=new THREE.BufferGeometry();
      geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      return geo;
    }
    function buildSecs(key){
      const g=new THREE.Group();
      const crowdPos=[],crowdCol=[];
      function strut(pA,pB,r,mat){
        const d=new THREE.Vector3().subVectors(pB,pA); const L=d.length();
        const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r*0.8,L,8),mat);
        m.position.copy(pA).addScaledVector(d,0.5);
        m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());
        g.add(m);
      }
      const CORNER=CORNERS.find(cc=>cc[0]===key);
      if(CORNER){
        const H=HofL(key);
        const t2=TIER;
        const bodyM=new THREE.MeshStandardMaterial({color:0x1a2440,roughness:.85,metalness:.05,side:THREE.DoubleSide});
        const body=new THREE.Mesh(sweepGeo(CORNER,H,0),bodyM);
        body.position.y=-0.02; g.add(body);
        makeZone(body,"stand-"+key,0);
        const rise=H/ROWS, NAS=12, A0=CORNER[3];
        const deck=(Hd,y0,u0,wip)=>{
          const rd=Hd/ROWS;
          for(let i=0;i<ROWS;i++){
            const y=y0+WALL+(i+1)*rd;
            const seat=(i===Math.floor(ROWS/2))?0x33415a:((i%2)?0x1b3a6b:0x204a90);
            for(let s2=0;s2<NAS;s2++){
              const a=A0+(Math.PI/2)*(s2+0.5)/NAS;
              const ru=RC+u0+(i+0.5)*DEPTH;
              const st=new THREE.Mesh(new THREE.BoxGeometry(RC*Math.PI/2/NAS*1.35,0.07,DEPTH*0.8),new THREE.MeshStandardMaterial({color:seat,roughness:.8}));
              st.position.set(CORNER[1]+ru*Math.cos(a),y+0.015,CORNER[2]+ru*Math.sin(a));
              st.rotation.y=-(a+Math.PI/2); g.add(st);
              if(i===ROWS-1){
                const rail=new THREE.Mesh(new THREE.BoxGeometry(RC*Math.PI/2/NAS*1.35,0.14,0.14),new THREE.MeshStandardMaterial({color:0xe2e8f0,emissive:0xfde68a,emissiveIntensity:.25}));
                rail.position.set(CORNER[1]+(RC+u0+(ROWS-0.35)*DEPTH)*Math.cos(a),y+0.23,CORNER[2]+(RC+u0+(ROWS-0.35)*DEPTH)*Math.sin(a));
                rail.rotation.y=-(a+Math.PI/2); g.add(rail);
              }
            }
            const n=(wip&&i===ROWS-1)?0:Math.max(2,Math.round((8+((sLv[key]||0)*3))/1.2));
            for(let j2=0;j2<n;j2++){
              const a=A0+Math.PI/2*Math.random();
              const ru=RC+u0+(i+0.5)*DEPTH+(Math.random()-0.5)*0.4;
              crowdPos.push(CORNER[1]+ru*Math.cos(a),y+0.22,CORNER[2]+ru*Math.sin(a));
              const cc2=new THREE.Color(palette[Math.floor(Math.random()*palette.length)]);
              crowdCol.push(cc2.r,cc2.g,cc2.b);
            }
          }
        };
        const arcDeco=(f,mat,yy,w,d)=>{
          for(let s2=0;s2<NAS;s2++){
            const a=A0+(Math.PI/2)*(s2+0.5)/NAS;
            const m=new THREE.Mesh(new THREE.BoxGeometry(RC*Math.PI/2/NAS*1.35,w,d),mat);
            m.position.set(CORNER[1]+f*Math.cos(a),yy,CORNER[2]+f*Math.sin(a));
            m.rotation.y=-(a+Math.PI/2); g.add(m);
          }
        };
        deck(H,-0.02,0);
        if(t2){
          const slv=(sLv[key]||0);
          const Hu=3.2+Math.max(0,slv-5)*HI, y0=WALL+H+1.6;
          const up=new THREE.Mesh(sweepGeo(CORNER,Hu,(ROWS/2)*DEPTH),bodyM);
          up.position.y=y0-0.02; g.add(up);
          deck(Hu,y0-0.02,(ROWS/2)*DEPTH,slv===5);
          arcDeco(RC+(ROWS/2)*DEPTH-0.12,new THREE.MeshStandardMaterial({color:0x1e293b,roughness:.6}),WALL+H+1.05,1.7,0.25);
          // structure porteuse extérieure (virage) : parement structurel + LED, pas « immeuble »
          {
            const rOut=RC+(ROWS/2)*DEPTH+ROWS*DEPTH;
            const chord=RC*Math.PI/2/NAS*1.35;
            const backM=new THREE.MeshStandardMaterial({color:0x2c3d5e,roughness:.55,metalness:.25});
            const ledCorner=new THREE.MeshStandardMaterial({color:0x111827,emissive:0xfbbf24,emissiveIntensity:1.3});
            const steelM=new THREE.MeshStandardMaterial({color:0x3b4a63,roughness:.5,metalness:.45});
            for(let s2=0;s2<NAS;s2++){
              const a=A0+(Math.PI/2)*(s2+0.5)/NAS;
              const w=new THREE.Mesh(new THREE.BoxGeometry(chord,y0,0.4),backM);
              w.position.set(CORNER[1]+(rOut+0.05)*Math.cos(a),y0/2,CORNER[2]+(rOut+0.05)*Math.sin(a));
              w.rotation.y=-(a+Math.PI/2); g.add(w);
              const pT=new THREE.Vector3(CORNER[1]+(rOut-0.4)*Math.cos(a),y0-0.05,CORNER[2]+(rOut-0.4)*Math.sin(a));
              const pB=new THREE.Vector3(CORNER[1]+(rOut-2.9)*Math.cos(a),0.35,CORNER[2]+(rOut-2.9)*Math.sin(a));
              strut(pT,pB,0.12,steelM);
            }
          }
        }
        const sl=sLv[key]||0;
        const topY=WALL+H+(t2?1.6+WALL+3.2+Math.max(0,((sLv[key]||0)-5))*HI:0);
        if(sl>=1){
          const colM=new THREE.MeshStandardMaterial({color:0xe2e8f0,roughness:.4,metalness:.2});
          const ch=topY+0.9;
          [0.28,0.72].forEach(f=>{
            const a=A0+Math.PI/2*f;
            const ru=RC+ROWS*DEPTH+0.55;
            const col=new THREE.Mesh(new THREE.CylinderGeometry(0.14,0.19,ch,8),colM);
            col.position.set(CORNER[1]+ru*Math.cos(a),ch/2,CORNER[2]+ru*Math.sin(a)); g.add(col);
            if(sl>=3){ const cap=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.18,0.5),colM); cap.position.set(CORNER[1]+ru*Math.cos(a),topY+0.9,CORNER[2]+ru*Math.sin(a)); g.add(cap); }
          });
        }
        if(sl>=2) arcDeco(RC+ROWS*DEPTH-0.25,new THREE.MeshStandardMaterial({color:0x0c1445,emissive:0x38bdf8,emissiveIntensity:.5,roughness:.3}),topY+0.45,0.95,0.3);
        if(sl>=3) arcDeco(RC+(ROWS-0.55)*DEPTH,new THREE.MeshStandardMaterial({color:0x111827,emissive:0xfbbf24,emissiveIntensity:1.5}),topY+0.06,0.2,0.2);
        if(sl>=5) arcDeco(RC+(Math.floor(ROWS/2)+0.85)*DEPTH,new THREE.MeshStandardMaterial({color:0xe2e8f0,roughness:.4}),WALL+H/2,0.26,1.5);
      }
      else secFlat.filter(s=>s.k===key).forEach(sec=>{
      const H=HofL(sec.skey);
      const t2=TIER;
      const out=new THREE.Vector3(Math.cos(sec.ry),0,-Math.sin(sec.ry));
      const along=new THREE.Vector3(Math.sin(sec.ry),0,Math.cos(sec.ry));
      const origin=new THREE.Vector3(sec.pos[0],0,sec.pos[1]);
      const rise=H/ROWS;
      const body=new THREE.Mesh(stairGeo(sec.len,H),new THREE.MeshStandardMaterial({color:0x1a2440,roughness:.85,metalness:.05,side:THREE.DoubleSide}));
      body.position.copy(origin); body.rotation.y=sec.ry; g.add(body);
      if(sec.zone) makeZone(body,sec.zone,0);
      // rangées de sièges colorées sur chaque marche
      for(let i=0;i<ROWS;i++){
        const y=WALL+(i+1)*rise;
        const seat=(i===Math.floor(ROWS/2))?0x33415a:((i%2)?0x1b3a6b:0x204a90);
        const strip=new THREE.Mesh(new THREE.BoxGeometry(sec.corner?sec.len*0.85:sec.len-1.6,0.07,DEPTH*0.8),new THREE.MeshStandardMaterial({color:seat,roughness:.8}));
        strip.position.copy(origin).addScaledVector(along,sec.len/2).addScaledVector(out,(i+0.5)*DEPTH);
        strip.position.y=y+0.035+(sec.corner?(sec.idx||0)*0.004:0); strip.rotation.y=sec.ry-Math.PI/2; g.add(strip);
        // parapet lumineux tout en haut
        if(i===ROWS-1){
          const rail=new THREE.Mesh(new THREE.BoxGeometry(sec.corner?sec.len*0.9:sec.len-0.8,0.14,0.14),new THREE.MeshStandardMaterial({color:0xe2e8f0,emissive:0xfde68a,emissiveIntensity:.25}));
          rail.position.copy(origin).addScaledVector(along,sec.len/2).addScaledVector(out,(ROWS-0.35)*DEPTH);
          rail.position.y=y+0.25+(sec.corner?(sec.idx||0)*0.004:0); rail.rotation.y=sec.ry-Math.PI/2; g.add(rail);
        }
        // foule
        const sk=sec.skey;
        const base=(sk==="e"||sk==="w")?Math.round((4400+((sLv[sk]||0)*2000))/55):Math.round((3400+((sLv[sk]||0)*1200))/45);
        const n=sec.corner?Math.max(1,Math.round((8+((sLv[sk]||0)*3))/CSEG)):Math.max(30,Math.min(160,base));
        for(let j=0;j<n;j++){
          const t=sec.corner?Math.random()*sec.len:Math.random()*(sec.len-2.4)+1.2;
          const u=(i+0.5)*DEPTH+(Math.random()-0.5)*0.4;
          const p=origin.clone().addScaledVector(along,t).addScaledVector(out,u);
          crowdPos.push(p.x,y+0.22,p.z);
          const c=new THREE.Color(palette[Math.floor(Math.random()*palette.length)]);
          crowdCol.push(c.r,c.g,c.b);
        }
      }
      // ---------- ÉTAGE 2 (global dès que les 8 sections sont au niveau 5) ----------
      if(t2){
        const slv=(sLv[sec.skey]||0);
        const Hu=3.2+Math.max(0,slv-5)*HI, y0=WALL+H+1.6, uOff=(ROWS/2)*DEPTH;
        const upper=new THREE.Mesh(stairGeo(sec.len,Hu),new THREE.MeshStandardMaterial({color:0x1a2440,roughness:.85,metalness:.05,side:THREE.DoubleSide}));
        upper.position.copy(origin).addScaledVector(out,uOff); upper.position.y=y0; upper.rotation.y=sec.ry; g.add(upper);
        const uRise=Hu/ROWS;
        for(let i=0;i<ROWS;i++){
          const yy=y0+WALL+(i+1)*uRise;
          const seat=(i%2)?0x1b3a6b:0x204a90;
          const st2=new THREE.Mesh(new THREE.BoxGeometry(sec.corner?sec.len*0.85:sec.len-1.6,0.07,DEPTH*0.8),new THREE.MeshStandardMaterial({color:seat,roughness:.8}));
          st2.position.copy(origin).addScaledVector(along,sec.len/2).addScaledVector(out,uOff+(i+0.5)*DEPTH);
          st2.position.y=yy+0.035; st2.rotation.y=sec.ry-Math.PI/2; g.add(st2);
          if(i===ROWS-1){
            const rail2=new THREE.Mesh(new THREE.BoxGeometry(sec.corner?sec.len*0.9:sec.len-0.8,0.14,0.14),new THREE.MeshStandardMaterial({color:0xe2e8f0,emissive:0xfde68a,emissiveIntensity:.25}));
            rail2.position.copy(origin).addScaledVector(along,sec.len/2).addScaledVector(out,uOff+(ROWS-0.35)*DEPTH);
            rail2.position.y=yy+0.25; rail2.rotation.y=sec.ry-Math.PI/2; g.add(rail2);
          }
          const un=sec.corner?1:Math.max(6,Math.round(14+((sLv[sec.skey]||0)*2)));
          const nUp=(slv===5&&i===ROWS-1)?0:un;
          for(let j2=0;j2<nUp;j2++){
            const tt=sec.corner?Math.random()*sec.len:Math.random()*(sec.len-2.4)+1.2;
            const uu=(i+0.5)*DEPTH+(Math.random()-0.5)*0.4;
            const pp=origin.clone().addScaledVector(along,tt).addScaledVector(out,uOff+uu);
            crowdPos.push(pp.x,yy+0.22,pp.z);
            const cc=new THREE.Color(palette[Math.floor(Math.random()*palette.length)]);
            crowdCol.push(cc.r,cc.g,cc.b);
          }
        }
        const fascia=new THREE.Mesh(new THREE.BoxGeometry(sec.corner?sec.len*0.95:sec.len-0.4,1.7,0.25),new THREE.MeshStandardMaterial({color:0x1e293b,roughness:.6}));
        fascia.position.copy(origin).addScaledVector(along,sec.len/2).addScaledVector(out,uOff-0.12);
        fascia.position.y=WALL+H+1.05; fascia.rotation.y=sec.ry-Math.PI/2; g.add(fascia);
        // structure porteuse extérieure : parement structurel, nervures + LED (plus « immeuble »)
        {
          const rOut=uOff+ROWS*DEPTH;
          const backM=new THREE.MeshStandardMaterial({color:0x2c3d5e,roughness:.55,metalness:.25});
          const ribM=new THREE.MeshStandardMaterial({color:0x1c2a44,roughness:.6});
          const ledWall=new THREE.MeshStandardMaterial({color:0x111827,emissive:0xfbbf24,emissiveIntensity:1.3});
          const wallHalf=(sec.len-0.6)/2, gw=3.5, gwSeg=wallHalf-gw;
          [-1,1].forEach(sd2=>{
            const tc=sec.len/2+sd2*(gw+gwSeg/2);
            const wm=new THREE.Mesh(new THREE.BoxGeometry(gwSeg,y0,0.4),backM);
            wm.position.copy(origin).addScaledVector(along,tc).addScaledVector(out,rOut+0.05);
            wm.position.y=y0/2; wm.rotation.y=sec.ry-Math.PI/2; g.add(wm);
            const nr=Math.max(3,Math.round(gwSeg/2.6));
            for(let ir=0;ir<nr;ir++){
              const rib=new THREE.Mesh(new THREE.BoxGeometry(0.5,y0,0.42),ribM);
              rib.position.copy(origin).addScaledVector(along,tc-gwSeg/2+(ir+0.5)*gwSeg/nr).addScaledVector(out,rOut+0.05);
              rib.position.y=y0/2; rib.rotation.y=sec.ry-Math.PI/2; g.add(rib);
            }
            const led=new THREE.Mesh(new THREE.BoxGeometry(gwSeg,0.28,0.44),ledWall);
            led.position.copy(origin).addScaledVector(along,tc).addScaledVector(out,rOut+0.05);
            led.position.y=y0-0.2; led.rotation.y=sec.ry-Math.PI/2; g.add(led);
          });
          const steelM=new THREE.MeshStandardMaterial({color:0x3b4a63,roughness:.5,metalness:.45});
          const beam=new THREE.Mesh(new THREE.BoxGeometry(sec.len-1.2,0.22,0.42),steelM);
          beam.position.copy(origin).addScaledVector(along,sec.len/2).addScaledVector(out,rOut-0.4);
          beam.position.y=y0-0.26; beam.rotation.y=sec.ry-Math.PI/2; g.add(beam);
          const nSt=Math.max(3,Math.round(sec.len/4.2));
          for(let i=0;i<nSt;i++){
            const t=Math.min(Math.max((i+0.5)/nSt*sec.len,1.1),sec.len-1.1);
            const pT=origin.clone().addScaledVector(along,t).addScaledVector(out,rOut-0.4); pT.y=y0-0.05;
            const pB=origin.clone().addScaledVector(along,t).addScaledVector(out,rOut-2.9); pB.y=0.35;
            strut(pT,pB,0.12,steelM);
          }
        }
      }
      // ---------- DÉTAILS PROGRESSIFS (réalisme croissant selon le niveau) ----------
      const sl=sLv[sec.skey]||0;
      const lenEff=sec.corner?sec.len*0.9:sec.len-0.8;
      const topY=WALL+H+(t2?1.6+WALL+3.2+Math.max(0,((sLv[sec.skey]||0)-5))*HI:0);
      if(sl>=1){
        const colM=new THREE.MeshStandardMaterial({color:0xe2e8f0,roughness:.4,metalness:.2});
        const nc=sec.corner?1:Math.max(3,Math.round(sec.len/7));
        for(let i=0;i<nc;i++){
          const t=(i+0.5)/nc*sec.len;
          const ch=topY+0.9;
          const col=new THREE.Mesh(new THREE.CylinderGeometry(0.14,0.19,ch,8),colM);
          col.position.copy(origin).addScaledVector(along,t).addScaledVector(out,ROWS*DEPTH+0.55);
          col.position.y=ch/2; g.add(col);
          if(sl>=3){
            const cap=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.18,0.5),colM);
            cap.position.copy(origin).addScaledVector(along,t).addScaledVector(out,ROWS*DEPTH+0.55);
            cap.position.y=topY+0.9; g.add(cap);
          }
        }
      }
      if(sl>=2){
        const glass=new THREE.Mesh(new THREE.BoxGeometry(lenEff,0.95,0.3),new THREE.MeshStandardMaterial({color:0x0c1445,emissive:0x38bdf8,emissiveIntensity:.5,roughness:.3}));
        glass.position.copy(origin).addScaledVector(along,sec.len/2).addScaledVector(out,ROWS*DEPTH-0.25);
        glass.position.y=topY+0.45; glass.rotation.y=sec.ry-Math.PI/2; g.add(glass);
      }
      if(sl>=3){
        const led=new THREE.Mesh(new THREE.BoxGeometry(lenEff,0.2,0.2),new THREE.MeshStandardMaterial({color:0x111827,emissive:0xfbbf24,emissiveIntensity:1.5}));
        led.position.copy(origin).addScaledVector(along,sec.len/2).addScaledVector(out,(ROWS-0.55)*DEPTH);
        led.position.y=topY+0.06; led.rotation.y=sec.ry-Math.PI/2; g.add(led);
      }
      if(sl>=4&&!sec.corner){
        const ad=new THREE.Mesh(new THREE.BoxGeometry(sec.len-1.4,0.85,0.14),new THREE.MeshStandardMaterial({color:0x04060d,emissive:0xffffff,emissiveMap:getTextures().led,emissiveIntensity:1.1,roughness:.5}));
        ad.position.copy(origin).addScaledVector(along,sec.len/2).addScaledVector(out,-0.4);
        ad.position.y=0.55; ad.rotation.y=sec.ry-Math.PI/2; g.add(ad);
      }
      if(sl>=5){
        const ledge=new THREE.Mesh(new THREE.BoxGeometry(lenEff,0.26,1.5),new THREE.MeshStandardMaterial({color:0xe2e8f0,roughness:.4}));
        ledge.position.copy(origin).addScaledVector(along,sec.len/2).addScaledVector(out,(Math.floor(ROWS/2)+0.85)*DEPTH);
        ledge.position.y=WALL+H/2; ledge.rotation.y=sec.ry-Math.PI/2; g.add(ledge);
      }
      });
      if(crowdPos.length){
        const nC=crowdPos.length/3;
        const im=new THREE.InstancedMesh(new THREE.BoxGeometry(0.28,0.6,0.22),new THREE.MeshStandardMaterial({roughness:.85}),nC);
        im.frustumCulled=false;
        const m4=new THREE.Matrix4();
        for(let i2=0;i2<nC;i2++){
          const cx2=crowdPos[i2*3], cy2=crowdPos[i2*3+1], cz2=crowdPos[i2*3+2];
          m4.makeRotationY(Math.atan2(-cx2,-cz2));
          m4.setPosition(cx2,cy2,cz2);
          im.setMatrixAt(i2,m4);
          im.setColorAt(i2,new THREE.Color(crowdCol[i2*3],crowdCol[i2*3+1],crowdCol[i2*3+2]));
        }
        g.add(im);
      }
      collapseGroup(g);
      return collectZones(g);
    }

    // ---------- TOITURE (reconstruite à chaque changement, légère) ----------
    function buildRoof(){
      const g=new THREE.Group();
      const rl=ext.roof||0;
      const bern=rl>=6;
      const roofD=[2.9,4.4,5.9,7.4,8.9,10.2,0][rl];
      const roofC=[7.75,7.0,6.25,5.5,4.75,4.25,0][rl];
      const LEDTEX=bern?getTextures().led:null;
      secFlat.forEach(sec=>{
        const out=new THREE.Vector3(Math.cos(sec.ry),0,-Math.sin(sec.ry));
        const along=new THREE.Vector3(Math.sin(sec.ry),0,Math.cos(sec.ry));
        const origin=new THREE.Vector3(sec.pos[0],0,sec.pos[1]);
        if(!bern){
          const slab=new THREE.Mesh(new THREE.BoxGeometry(sec.len+1.8,0.5,roofD),new THREE.MeshStandardMaterial({color:rl>=4?0x8a7a3d:0x2f3a55,roughness:.6,metalness:.3}));
          slab.position.copy(origin).addScaledVector(along,sec.len/2).addScaledVector(out,roofC);
          slab.position.y=sec.H+3.1+(sec.corner?(sec.idx||0)*0.012:0); slab.rotation.y=sec.ry-Math.PI/2; g.add(slab);
          makeZone(slab,"roof",0.04);
          const under=new THREE.Mesh(new THREE.PlaneGeometry(sec.len+1.8,roofD),new THREE.MeshBasicMaterial({color:0xfde68a,transparent:true,opacity:.12,side:THREE.DoubleSide}));
          under.position.copy(slab.position); under.position.y=sec.H+2.82+(sec.corner?(sec.idx||0)*0.012:0); under.rotation.x=-Math.PI/2; under.rotation.z=sec.ry-Math.PI/2; g.add(under);
        }else{
          const ru0=-2.2, ru1=10.8, NAP=9, arcPts=[];
          for(let i=0;i<=NAP;i++){ const t=i/NAP; arcPts.push(new THREE.Vector2(ru0+(ru1-ru0)*t,Math.sin(t*Math.PI)*1.35)); }
          for(let i=NAP;i>=0;i--){ const t=i/NAP; arcPts.push(new THREE.Vector2(ru0+(ru1-ru0)*t,Math.sin(t*Math.PI)*1.35-0.35)); }
          const shell=new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(arcPts),{depth:sec.len+1.6,bevelEnabled:false}),new THREE.MeshStandardMaterial({color:0xdfe6ee,roughness:.24,metalness:.88,side:THREE.DoubleSide}));
          shell.position.copy(origin); shell.position.y=sec.H+3.4+(sec.corner?(sec.idx||0)*0.012:0); shell.rotation.y=sec.ry; g.add(shell);
          makeZone(shell,"roof",0.08);
          const band=new THREE.Mesh(new THREE.BoxGeometry(sec.len+1.4,1.25,0.2),new THREE.MeshStandardMaterial({color:0x04060d,emissive:0xffffff,emissiveMap:LEDTEX,emissiveIntensity:1.7,roughness:.5}));
          band.position.copy(origin).addScaledVector(along,sec.len/2).addScaledVector(out,ru0-0.35);
          band.position.y=sec.H+2.55+(sec.corner?(sec.idx||0)*0.012:0); band.rotation.y=sec.ry-Math.PI/2; g.add(band);
          const under=new THREE.Mesh(new THREE.PlaneGeometry(sec.len+1.6,ru1-ru0),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.2,side:THREE.DoubleSide}));
          under.position.copy(origin).addScaledVector(along,sec.len/2).addScaledVector(out,(ru0+ru1)/2);
          under.position.y=sec.H+3.2+(sec.corner?(sec.idx||0)*0.012:0); under.rotation.x=-Math.PI/2; under.rotation.z=sec.ry-Math.PI/2; g.add(under);
          if(!sec.corner){
            [0.3,0.7].forEach(f=>{
              const post=new THREE.Mesh(new THREE.BoxGeometry(0.3,sec.H+3.2,0.3),new THREE.MeshStandardMaterial({color:0xe2e8f0,roughness:.35,metalness:.6}));
              post.position.copy(origin).addScaledVector(along,sec.len*f).addScaledVector(out,10.2);
              post.position.y=(sec.H+3.2)/2; g.add(post);
            });
          }
        }
      });
    }

    // ---------- ÉCRAN GÉANT (progressif : petit au départ) ----------
    function buildScreen(){
      const g=new THREE.Group();
      const sl=ext.screen||0;
      const sw=[5,8,11][sl], sh=[2,3.2,4.2][sl];
      const y=secFlat[0].H+4.6, zs=-19.5-ROWS*DEPTH-1.2;
      const panel=new THREE.Mesh(new THREE.BoxGeometry(sw,sh,0.5),new THREE.MeshStandardMaterial({color:0x0c1445}));
      const face=new THREE.Mesh(new THREE.PlaneGeometry(sw-0.6,sh-0.6),new THREE.MeshBasicMaterial({map:getTextures().screen}));
      face.position.z=0.28; g.add(panel); g.add(face);
      const frame=new THREE.Mesh(new THREE.BoxGeometry(0.5,1.6,0.5),new THREE.MeshStandardMaterial({color:0x334155}));
      frame.position.set(-sw/2-0.5,-sh/2-0.7,0); g.add(frame);
      const frame2=frame.clone(); frame2.position.x=sw/2+0.5; g.add(frame2);
      g.position.set(0,y,zs);
      makeZone(panel,"screen",0.02);
      return collectZones(g);
    }

    // ---------- LOGES VIP (tribune ouest) ----------
    function buildVip(){
      const g=new THREE.Group();
      const out=new THREE.Vector3(Math.cos(Math.PI),0,-Math.sin(Math.PI));
      const along=new THREE.Vector3(Math.sin(Math.PI),0,Math.cos(Math.PI));
      const origin=new THREE.Vector3(-13.5,0,14);
      const Hw=HofL("w");
      const row=2, y=WALL+3*(Hw/ROWS)+0.55;
      const vipBox=new THREE.Mesh(new THREE.BoxGeometry(14,1.3,DEPTH*1.7),new THREE.MeshStandardMaterial({color:0xb45309,emissive:0xfbbf24,emissiveIntensity:(ext.vip>0)?(0.25+ext.vip*0.2):0.0,roughness:.4,transparent:true,opacity:(ext.vip>0)?1:.14}));
      vipBox.position.copy(origin).addScaledVector(along,14).addScaledVector(out,(row+0.4)*DEPTH);
      vipBox.position.y=y; vipBox.rotation.y=Math.PI-Math.PI/2; g.add(vipBox);
      makeZone(vipBox,"vip",(ext.vip>0)?0.25:0.02);
      return collectZones(g);
    }

    // ---------- TAPIS ROUGE (uniquement à partir du rang 2) ----------
    function buildCarpets(){
      const g=new THREE.Group();
      if(!(ext&&ext.tier2)) return g;
      const redM=new THREE.MeshStandardMaterial({color:0xdc2626,roughness:.55,emissive:0x7f1d1d,emissiveIntensity:.45});
      const goldM=new THREE.MeshStandardMaterial({color:0xfbbf24,roughness:.3,metalness:.6,emissive:0xb45309,emissiveIntensity:.4});
      [0,Math.PI/2,Math.PI,Math.PI*1.5].forEach(phi=>{
        const edgeR=(phi===Math.PI/2||phi===Math.PI*1.5)?edgeNS:edgeEW;
        if(!(ext&&ext.tier2)) return; // tapis rouge à partir du rang 2 uniquement
        const dC=38.4-edgeR, cc=(38.4+edgeR)/2;
        const putC=(geo,mat,lx,lz,y)=>{
          const m=new THREE.Mesh(geo,mat);
          m.position.set((cc+lz)*Math.cos(phi)-lx*Math.sin(phi),y,(cc+lz)*Math.sin(phi)+lx*Math.cos(phi));
          m.rotation.y=Math.PI/2-phi; g.add(m);
        };
        putC(new THREE.BoxGeometry(4.4,0.05,dC),redM,0,0,0.085);
        [-1,1].forEach(sd=> putC(new THREE.BoxGeometry(0.18,0.07,dC+0.1),goldM,sd*2.2,0,0.09));
      });
      return g;
    }

    // ---------- TUNNELS + ENTRÉES DU STADE (repilés à la taille du stade) ----------
    function buildTunnels(){
      const g=new THREE.Group();
      const concM=new THREE.MeshStandardMaterial({color:0xe2e8f0,roughness:.4,metalness:.2});
      const darkM=new THREE.MeshStandardMaterial({color:0x1e293b,roughness:.7});
      const soffitM=new THREE.MeshStandardMaterial({color:0xfde68a,emissive:0xfbbf24,emissiveIntensity:1.3,roughness:.4});
      const fM=new THREE.MeshStandardMaterial({color:0xf59e0b,emissive:0xfbbf24,emissiveIntensity:.45,metalness:.6,roughness:.4});
      const backB=new THREE.MeshBasicMaterial({color:0x05070f});
      [[0,edgeEW],[Math.PI/2,edgeNS],[Math.PI,edgeEW],[Math.PI*1.5,edgeNS]].forEach(pp=>{
        const phi=pp[0], edgeR=pp[1];
        const tl=38.5-edgeR+0.5, tc=(38.5+edgeR)/2;
        const RYr=Math.PI/2-phi, RYt=-(phi+Math.PI/2);
        const putT=(geo,mat,r2,lx,y,ry)=>{
          const m=new THREE.Mesh(geo,mat);
          m.position.set(r2*Math.cos(phi)-lx*Math.sin(phi),y,r2*Math.sin(phi)+lx*Math.cos(phi));
          if(ry!==undefined) m.rotation.y=ry; g.add(m);
        };
        putT(new THREE.BoxGeometry(0.25,4.4,tl),darkM,tc,-3.15,2.2,RYr);
        putT(new THREE.BoxGeometry(0.25,4.4,tl),darkM,tc,3.15,2.2,RYr);
        putT(new THREE.BoxGeometry(6.8,0.3,tl),concM,tc,0,4.55,RYr);
        putT(new THREE.BoxGeometry(4.2,0.06,tl-0.8),soffitM,tc-0.2,0,4.38,RYr);
        putT(new THREE.BoxGeometry(0.5,4.6,0.5),fM,edgeR+0.3,-3.45,2.3);
        putT(new THREE.BoxGeometry(0.5,4.6,0.5),fM,edgeR+0.3,3.45,2.3);
        putT(new THREE.BoxGeometry(7.4,0.95,0.5),fM,edgeR+0.3,0,4.5,RYt);
        putT(new THREE.BoxGeometry(6.4,4.4,0.3),backB,edgeR-1.1,0,2.2,RYr);
      });
      return g;
    }

    // ---------- FRANCHISSEMENTS : passerelle en face de chaque entrée à partir du rang 2 ----------
    function buildBridges(){
      const g=new THREE.Group();
      const concM=new THREE.MeshStandardMaterial({color:0xe2e8f0,roughness:.45,metalness:.2});
      const darkM=new THREE.MeshStandardMaterial({color:0x1e293b,roughness:.7});
      const railM=new THREE.MeshStandardMaterial({color:0x94a3b8,roughness:.4,metalness:.5});
      const goldM=new THREE.MeshStandardMaterial({color:0xfbbf24,emissive:0xb45309,emissiveIntensity:.6,metalness:.6,roughness:.35});
      if(!TIER){ // sous le rang 2 : passages piétons peints dans les 8 couloirs
        ROAD_AXES.forEach(phi=>{
          const RYr=Math.PI/2-phi;
          for(let k2=0;k2<5;k2++){
            const m=new THREE.Mesh(new THREE.BoxGeometry(0.55,0.02,5.5),new THREE.MeshStandardMaterial({color:0x9aa3b5,roughness:.7}));
            m.position.set(50.25*Math.cos(phi)-(k2-2)*1.05*Math.sin(phi),0.09,50.25*Math.sin(phi)+(k2-2)*1.05*Math.cos(phi));
            m.rotation.y=RYr; g.add(m);
          }
        });
        return g;
      }
      [0,Math.PI/2,Math.PI,Math.PI*1.5].forEach(phi=>{ // pont en face de chaque entrée
        const RYr=Math.PI/2-phi;
        const putB=(geo,mat,r0,lx,y,ry)=>{
          const m=new THREE.Mesh(geo,mat);
          m.position.set(r0*Math.cos(phi)-lx*Math.sin(phi),y,r0*Math.sin(phi)+lx*Math.cos(phi));
          if(ry!==undefined) m.rotation.y=ry; g.add(m);
        };
        // tablier couvrant le carrefour + l'embouchure de l'avenue
        putB(new THREE.BoxGeometry(9.4,0.32,9),concM,48.9,0,2.84,RYr);
        putB(new THREE.BoxGeometry(0.6,2.68,0.6),darkM,50.1,0,1.34,RYr);
        [-4.58,4.58].forEach(lx2=> putB(new THREE.BoxGeometry(0.12,1.05,9),railM,48.9,lx2,3.525,RYr));
        [-4.66,4.66].forEach(lx2=> putB(new THREE.BoxGeometry(0.12,0.12,9.4),goldM,48.9,lx2,4.13,RYr));
        // escalier d'accès côté parvis (aligné avec l'entrée)
        for(let k2=0;k2<9;k2++){
          const hh=(k2+1)*0.33;
          putB(new THREE.BoxGeometry(4.4,hh,0.32),concM,43.06+k2*0.32+0.16,0,hh/2,RYr);
        }
        // escaliers latéraux côté route, de part et d'autre de l'avenue
        [-3.6,3.6].forEach(lx2=>{
          for(let k2=0;k2<9;k2++){
            const h2=(9-k2)*0.33;
            putB(new THREE.BoxGeometry(2.2,h2,0.32),concM,53.44+k2*0.32+0.16,lx2,h2/2,RYr);
          }
        });
      });
      return g;
    }

    // ---------- DÉCORS DU PARVIS PAR PALIER (comme les ponts, au fil du développement) ----------
    function buildPlaza(){
      const g=new THREE.Group();
      const darkM=new THREE.MeshStandardMaterial({color:0x1e293b,roughness:.7});
      const goldM=new THREE.MeshStandardMaterial({color:0xfbbf24,emissive:0xb45309,emissiveIntensity:.45,metalness:.6,roughness:.35});
      const waterM=new THREE.MeshStandardMaterial({color:0x38bdf8,emissive:0x38bdf8,emissiveIntensity:.9,roughness:.15,transparent:true,opacity:.75});
      const flagM=new THREE.MeshStandardMaterial({color:0xfbbf24,emissive:0x7c2d12,emissiveIntensity:.4,side:THREE.DoubleSide,roughness:.6});
      const putP=(geo,mat,rr,ang,lx,y,ry)=>{
        const m=new THREE.Mesh(geo,mat);
        m.position.set(rr*Math.cos(ang)-lx*Math.sin(ang),y,rr*Math.sin(ang)+lx*Math.cos(ang));
        if(ry!==undefined) m.rotation.y=ry;
        g.add(m);
      };
      if(lvl>=1){ // palier 2 : mâts de drapeaux dorés aux quatre entrées
        [0,Math.PI/2,Math.PI,Math.PI*1.5].forEach(phi=>{
          [-5.2,5.2].forEach(lx2=>{
            putP(new THREE.CylinderGeometry(0.09,0.14,11,8),goldM,58,phi,lx2,5.5);
            putP(new THREE.PlaneGeometry(2.6,1.6),flagM,58,phi,lx2,9.9,phi+Math.PI/2);
          });
        });
      }
      if(lvl>=2){ // palier 3 : statue dorée du buteur de part et d'autre de chaque entrée
        [0,Math.PI/2,Math.PI,Math.PI*1.5].forEach(phi=>{
          [-5.2,5.2].forEach(lx2=>{
            putP(new THREE.BoxGeometry(2.3,1.6,2.3),darkM,41.5,phi,lx2,0.8);
            putP(new THREE.BoxGeometry(1.1,1.5,0.7),goldM,41.5,phi,lx2,2.75);
            putP(new THREE.BoxGeometry(0.42,1.3,0.42),goldM,41.5,phi,lx2-0.28,2.95);
            putP(new THREE.BoxGeometry(0.42,1.3,0.42),goldM,41.5,phi,lx2+0.28,2.95);
            putP(new THREE.BoxGeometry(0.36,1.4,0.36),goldM,41.5,phi,lx2-0.72,4.1);
            putP(new THREE.BoxGeometry(0.36,1.4,0.36),goldM,41.5,phi,lx2+0.72,4.1);
            putP(new THREE.SphereGeometry(0.42,10,8),goldM,41.5,phi,lx2,4.9);
          });
        });
      }
      if(lvl>=3){ // palier 4 : fontaines lumineuses en diagonale
        [Math.PI/4,3*Math.PI/4,5*Math.PI/4,7*Math.PI/4].forEach(a2=>{
          putP(new THREE.CylinderGeometry(3,3.3,0.7,20),darkM,38.6,a2,0,0.35);
          putP(new THREE.CylinderGeometry(2.6,2.6,0.18,20),waterM,38.6,a2,0,0.62);
          putP(new THREE.CylinderGeometry(0.45,0.9,2.4,10),waterM,38.6,a2,0,1.8);
          putP(new THREE.SphereGeometry(0.6,10,8),waterM,38.6,a2,0,3.1);
        });
      }
      if(lvl>=4){ // palier 5 : kiosques fan-zone sur le parvis
        ROAD_AXES.forEach(a2=>{
          const lx2=(Math.random()<0.5)?3.4:-3.4;
          putP(new THREE.BoxGeometry(2.6,2.5,2.6),darkM,39.2,a2,lx2,1.25);
          putP(new THREE.BoxGeometry(3.4,0.18,3.4),goldM,39.2,a2,lx2,2.66);
          putP(new THREE.BoxGeometry(2.4,0.6,0.08),new THREE.MeshStandardMaterial({color:0x04060d,emissive:0xfbbf24,emissiveIntensity:1.2}),38,a2,lx2,1.8,Math.PI/2-a2);
        });
      }
      collapseGroup(g);
      return g;
    }

    // ---------- VOITURES GARÉES : les parkings se remplissent avec la taille du stade ----------
    function buildParked(){
      const g=new THREE.Group();
      const tot2=((STADIUMS[lvl]&&STADIUMS[lvl].cap)||0)+standExtra(ext);
      const occBase=Math.max(0.06,Math.min(1,tot2/60000));
      const occExt=Math.max(0,Math.min(1,(tot2-60000)/50000));
      const glassM=new THREE.MeshStandardMaterial({color:0x101827,roughness:.2,metalness:.6});
      const carMats=[0xe2e8f0,0x1f2937,0xb91c1c,0xf59e0b,0x0e7490,0x475569,0x166534,0x2563eb].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.35,metalness:.5}));
      ALL_AXES.forEach((phi,ai)=>{
        const occ=(ai<ROAD_AXES.length)?occBase:occExt;
        [-1,1].forEach(row=>{
          for(let k2=0;k2<10;k2++){
            if(Math.random()>occ) continue;
            const lx=(k2-4.5)*2.6, rc=67.3+row*4.6;
            if(Math.abs(lx)<3) continue; // couloir piéton/voitures réservé au centre du parking
            const rot=Math.PI/2-phi;
            const b=new THREE.Mesh(new THREE.BoxGeometry(1.7,0.7,3.8),carMats[Math.floor(Math.random()*carMats.length)]);
            b.position.set(rc*Math.cos(phi)-lx*Math.sin(phi),0.45,rc*Math.sin(phi)+lx*Math.cos(phi));
            b.rotation.y=rot; g.add(b);
            const ro=new THREE.Mesh(new THREE.BoxGeometry(1.5,0.55,1.95),glassM);
            ro.position.set((rc+0.15)*Math.cos(phi)-lx*Math.sin(phi),1.08,(rc+0.15)*Math.sin(phi)+lx*Math.cos(phi));
            ro.rotation.y=rot; g.add(ro);
          }
        });
      });
      collapseGroup(g);
      return g;
    }

    if(first){
    // ---------- CENTRE MÉDICAL (banc ouest) ----------
    {
      const med=new THREE.Group();
      const shell=new THREE.Mesh(new THREE.BoxGeometry(1.6,1.7,12),new THREE.MeshStandardMaterial({color:0x1e293b,roughness:.6}));
      const glass=new THREE.Mesh(new THREE.PlaneGeometry(1.2,11.4),new THREE.MeshBasicMaterial({color:0x7dd3fc,transparent:true,opacity:.25,side:THREE.DoubleSide}));
      glass.rotation.y=Math.PI/2; glass.position.set(0.55,0,0);
      med.add(shell); med.add(glass);
      med.position.set(-12.2,0.85,0); scene.add(med);
      dynRef.current.staticZones.push(makeZone(shell,"med",0.05));
    }

    // ---------- PYLÔNES + PROJECTEURS ----------
    [[26,26],[26,-26],[-26,26],[-26,-26]].forEach(p=>{
      const col=new THREE.Mesh(new THREE.BoxGeometry(0.5,15,0.5),new THREE.MeshStandardMaterial({color:0x334155,roughness:.7}));
      col.position.set(p[0],7.5,p[1]); scene.add(col);
      const head=new THREE.Mesh(new THREE.BoxGeometry(3,1.6,0.5),new THREE.MeshStandardMaterial({color:0x475569,emissive:0xfde68a,emissiveIntensity:1.4}));
      head.position.set(p[0],15.4,p[1]); head.rotation.y=Math.atan2(-p[0],-p[1]); scene.add(head);
      const sp=new THREE.SpotLight(0xfff2cc,1700,150,0.55,0.55,1.3);
      sp.position.set(p[0],15,p[1]); sp.target.position.set(0,0,0); scene.add(sp); scene.add(sp.target);
    });
    }

    // ---------- MISE À JOUR INCREMENTALE (0 délai : seule la section achetée se reconstruit) ----------
    {
      const d=dynRef.current;
      const prev=(d.lastExt&&d.lastExt.stands)||{};
      const full=first||d.lastLvl!==lvl||d.lastTier!==TIER;
      ["n","s","e","w","ne","nw","sw","se"].forEach(k=>{
        if(full||(prev[k]||0)!==(sLv[k]||0)){
          removeG(d.secs[k]);
          d.secs[k]=buildSecs(k);
          scene.add(d.secs[k]);
        }
      });
      removeG(d.roofG); d.roofG=buildRoof(); scene.add(d.roofG);
      removeG(d.screenG); d.screenG=buildScreen(); scene.add(d.screenG);
      removeG(d.vipG); d.vipG=buildVip(); scene.add(d.vipG);
      removeG(d.carpetG); d.carpetG=buildCarpets(); scene.add(d.carpetG);
      removeG(d.tunnelG); d.tunnelG=buildTunnels(); scene.add(d.tunnelG);
      removeG(d.bridgeG); d.bridgeG=buildBridges(); scene.add(d.bridgeG);
      removeG(d.plazaG); d.plazaG=buildPlaza(); scene.add(d.plazaG);
      removeG(d.parkedG); d.parkedG=buildParked(); scene.add(d.parkedG);
      if(walkersRef.current){
        const tot2=((STADIUMS[lvl]&&STADIUMS[lvl].cap)||0)+standExtra(ext);
        walkersRef.current.nActive=Math.max(30,Math.min(300,Math.round(300*tot2/110000)));
        walkersRef.current.endR=[edgeEW+0.1,edgeNS+0.1,edgeEW+0.1,edgeNS+0.1];
        walkersRef.current.bridge=TIER;
      }
      d.lastExt=ext; d.lastLvl=lvl; d.lastTier=TIER;
      refreshPicks();
    }
    dirtyRef.current=true;
  },[lvl,ext]);

  return <div ref={wrapRef} className="absolute inset-0"/>;
}

// Mini GAB Arena pour le bouton de navigation : le vrai modèle 3D, en réduction, qui tourne lentement
export function StadiumMiniIcon(){
  const wrapRef=useRef(null);
  useEffect(()=>{
    const wrap=wrapRef.current;
    if(!wrap) return undefined;
    let renderer=null;
    try{ renderer=new THREE.WebGLRenderer({antialias:true,alpha:true}); }catch(e){ return undefined; }
    renderer.setPixelRatio(Math.min(1.5,window.devicePixelRatio||1));
    renderer.setSize(140,101);
    renderer.domElement.style.width="140px";
    renderer.domElement.style.height="101px";
    wrap.appendChild(renderer.domElement);
    const scene=new THREE.Scene();
    const camera=new THREE.PerspectiveCamera(40,140/101,0.5,400);
    scene.add(new THREE.HemisphereLight(0x9db9ff,0x0a1024,0.95));
    scene.add(new THREE.AmbientLight(0x25355a,0.75));
    const dir=new THREE.DirectionalLight(0xcfdcff,1.15); dir.position.set(24,46,16); scene.add(dir);
    const ROWS=8, DEPTH=1.15, WALL=1.5, H=14, Hu=5.2, y0=WALL+H+1.6;
    function stairGeo(len,Hh){
      const rise=Hh/ROWS, pts=[new THREE.Vector2(0,0),new THREE.Vector2(0,WALL)];
      for(let i=0;i<ROWS;i++){ pts.push(new THREE.Vector2(i*DEPTH,WALL+(i+1)*rise)); pts.push(new THREE.Vector2((i+1)*DEPTH,WALL+(i+1)*rise)); }
      pts.push(new THREE.Vector2(ROWS*DEPTH,0));
      return new THREE.ExtrudeGeometry(new THREE.Shape(pts),{depth:len,bevelEnabled:false});
    }
    const g=new THREE.Group();
    const T=getTextures();
    const bodyM=new THREE.MeshStandardMaterial({color:0x1a2440,roughness:.85,side:THREE.DoubleSide});
    const seatA=new THREE.MeshStandardMaterial({color:0x1b3a6b,roughness:.8});
    const seatB=new THREE.MeshStandardMaterial({color:0x204a90,roughness:.8});
    const roofM=new THREE.MeshStandardMaterial({color:0x55452a,roughness:.6,metalness:.3});
    const railM=new THREE.MeshStandardMaterial({color:0xe2e8f0,emissive:0xfde68a,emissiveIntensity:.3});
    const ledM=new THREE.MeshStandardMaterial({color:0x111827,emissive:0xfbbf24,emissiveIntensity:1.4});
    const postM=new THREE.MeshStandardMaterial({color:0xe2e8f0,emissive:0xfde68a,emissiveIntensity:.25});
    const darkM=new THREE.MeshStandardMaterial({color:0x0c1445,emissive:0x38bdf8,emissiveIntensity:.5,roughness:.3});
    const crowdPos=[],crowdCol=[];
    function addRows(len,origin,along,out,yBase,Hh,uOff){
      const rise=Hh/ROWS;
      for(let i=0;i<ROWS;i++){
        const st=new THREE.Mesh(new THREE.BoxGeometry(len-1.6,0.07,DEPTH*0.8),(i%2?seatA:seatB));
        st.position.copy(origin).addScaledVector(along,len/2).addScaledVector(out,uOff+(i+0.5)*DEPTH);
        st.position.y=yBase+WALL+(i+1)*rise+0.03; st.rotation.y=st.rotation.y; g.add(st);
        const n=Math.max(2,Math.round(len/3));
        for(let j2=0;j2<n;j2++){
          const p=origin.clone().addScaledVector(along,1+Math.random()*(len-2)).addScaledVector(out,uOff+(i+0.5)*DEPTH+(Math.random()-0.5)*0.4);
          crowdPos.push(p.x,yBase+WALL+(i+1)*rise+0.22,p.z);
          const c=new THREE.Color([0xfbbf24,0x38bdf8,0xf87171,0xa3e635,0xe2e8f0,0xd97706][Math.floor(Math.random()*6)]);
          crowdCol.push(c.r,c.g,c.b);
        }
      }
    }
    [{len:19,pos:[-9.5,-19.5],ry:Math.PI/2},{len:19,pos:[9.5,19.5],ry:-Math.PI/2},{len:31,pos:[13.5,-15.5],ry:0},{len:31,pos:[-13.5,15.5],ry:Math.PI}].forEach(s=>{
      const out=new THREE.Vector3(Math.cos(s.ry),0,-Math.sin(s.ry));
      const along=new THREE.Vector3(Math.sin(s.ry),0,Math.cos(s.ry));
      const origin=new THREE.Vector3(s.pos[0],0,s.pos[1]);
      const b=new THREE.Mesh(stairGeo(s.len,H),bodyM); b.position.copy(origin); b.rotation.y=s.ry; g.add(b);
      addRows(s.len,origin,along,out,0,H,0);
      const up=new THREE.Mesh(stairGeo(s.len,Hu),bodyM);
      up.position.copy(origin).addScaledVector(out,4.6); up.position.y=y0; up.rotation.y=s.ry; g.add(up);
      addRows(s.len,origin,along,out,y0,Hu,4.6);
      const rail=new THREE.Mesh(new THREE.BoxGeometry(s.len-0.8,0.14,0.14),railM);
      rail.position.copy(origin).addScaledVector(along,s.len/2).addScaledVector(out,4.6+(ROWS-0.35)*DEPTH);
      rail.position.y=y0+WALL+Hu+0.22; rail.rotation.y=s.ry-Math.PI/2; g.add(rail);
      const led=new THREE.Mesh(new THREE.BoxGeometry(s.len-0.8,0.2,0.2),ledM);
      led.position.copy(origin).addScaledVector(along,s.len/2).addScaledVector(out,4.6+(ROWS+0.3)*DEPTH);
      led.position.y=y0+0.06; led.rotation.y=s.ry-Math.PI/2; g.add(led);
      const slab=new THREE.Mesh(new THREE.BoxGeometry(s.len+1.8,0.5,9.5),roofM);
      slab.position.copy(origin).addScaledVector(along,s.len/2).addScaledVector(out,3.9);
      slab.position.y=y0+WALL+Hu+3; slab.rotation.y=s.ry-Math.PI/2; g.add(slab);
    });
    // virages simplifiés
    [[9.5,-15.5,-Math.PI/2],[-9.5,-15.5,Math.PI],[-9.5,15.5,Math.PI/2],[9.5,15.5,0]].forEach(c=>{
      const Hh=H,Hu2=Hu;
      const NA=10, rise=Hh/ROWS, prof=[[0,0],[0,WALL]];
      for(let i=0;i<ROWS;i++){ prof.push([i*DEPTH,WALL+(i+1)*rise]); prof.push([(i+1)*DEPTH,WALL+(i+1)*rise]); }
      prof.push([ROWS*DEPTH,0]);
      const pos=[],idx=[];
      for(let k=0;k<=NA;k++){
        const a=c[3]-0.05+(Math.PI/2+0.1)*k/NA;
        for(let p=0;p<prof.length;p++) pos.push(c[1]+(4+prof[p][0])*Math.cos(a),prof[p][1],c[2]+(4+prof[p][0])*Math.sin(a));
      }
      const NP=prof.length;
      const geo=new THREE.BufferGeometry();
      geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
      for(let k=0;k<NA;k++) for(let p=0;p<NP-1;p++){ const i0=k*NP+p; idx.push(i0,i0+1,i0+NP, i0+1,i0+NP+1,i0+NP); }
      geo.setIndex(idx); geo.computeVertexNormals();
      const m=new THREE.Mesh(geo,bodyM); g.add(m);
    });
    // pelouse + buts + écran + pylônes
    const pitch=new THREE.Mesh(new THREE.PlaneGeometry(22,34),new THREE.MeshStandardMaterial({map:T.pitch,roughness:.95}));
    pitch.rotation.x=-Math.PI/2; pitch.position.y=0.04; g.add(pitch);
    const postM2=postM;
    [[0,-17.4],[0,17.4]].forEach(zs=>{
      const gg=new THREE.Group();
      [[-2,0],[2,0]].forEach(p=>{ const post=new THREE.Mesh(new THREE.BoxGeometry(0.14,1.35,0.14),postM2); post.position.set(p[0],0.68,0); gg.add(post); });
      const bar=new THREE.Mesh(new THREE.BoxGeometry(4.14,0.14,0.14),postM2); bar.position.set(0,1.35,0); gg.add(bar);
      gg.position.set(0,0.04,zs[1]); if(zs[1]>0) gg.rotation.y=Math.PI; g.add(gg);
    });
    const spanel=new THREE.Mesh(new THREE.BoxGeometry(8,3.2,0.5),new THREE.MeshStandardMaterial({color:0x0c1445}));
    const sface=new THREE.Mesh(new THREE.PlaneGeometry(7.4,2.6),new THREE.MeshBasicMaterial({map:T.screen}));
    sface.position.z=0.28; spanel.add(sface);
    spanel.position.set(0,y0+WALL+Hu+5.2,-32.5); spanel.rotation.y=Math.PI; g.add(spanel);
    [[22,22],[22,-22],[-22,22],[-22,-22]].forEach(p=>{
      const col=new THREE.Mesh(new THREE.BoxGeometry(0.45,13,0.45),new THREE.MeshStandardMaterial({color:0x334155}));
      col.position.set(p[0],6.5,p[1]); g.add(col);
      const head=new THREE.Mesh(new THREE.BoxGeometry(2.4,1.2,0.4),new THREE.MeshStandardMaterial({color:0x475569,emissive:0xfde68a,emissiveIntensity:1.2}));
      head.position.set(p[0]*0.96,13.4,p[1]*0.96); head.rotation.y=Math.atan2(-p[0],-p[1]); g.add(head);
    });
    if(crowdPos.length){
      const cg2=new THREE.BufferGeometry();
      cg2.setAttribute("position",new THREE.Float32BufferAttribute(crowdPos,3));
      cg2.setAttribute("color",new THREE.Float32BufferAttribute(crowdCol,3));
      g.add(new THREE.Points(cg2,new THREE.PointsMaterial({size:0.32,vertexColors:true,sizeAttenuation:true})));
    }
    collapseGroup(g);
    scene.add(g);
    let raf=0, last=0, disposed=false;
    function loop(){
      raf=requestAnimationFrame(loop);
      const t=performance.now();
      if(t-last<45) return;
      last=t;
      const tt=t/1000;
      const az=tt*0.14, el=0.66+Math.sin(tt*0.13)*0.06, r=33;
      camera.position.set(r*Math.sin(el)*Math.sin(az),r*Math.cos(el)+7,r*Math.sin(el)*Math.cos(az));
      camera.lookAt(0,7,0);
      renderer.render(scene,camera);
    }
    loop();
    const ro=new ResizeObserver(()=>{});
    ro.observe(wrap);
    return ()=>{
      disposed=true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      scene.traverse(o=>{ if(o.geometry) o.geometry.dispose(); if(o.material){ (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{ if(m.map&&!m.map.userData.keep) m.map.dispose(); m.dispose(); }); } });
      renderer.dispose();
      if(renderer.domElement.parentNode===wrap) wrap.removeChild(renderer.domElement);
    };
  },[]);
  return <div ref={wrapRef} className="w-[140px] h-[101px] block"/>;
}

export function StadiumModal({ eco, setEco, onClose }){  const lvl=(eco.stadium||0);
  const cur=STADIUMS[lvl];
  const next=STADIUMS[lvl+1];
  const ext=eco.ext||{};
  const coins=(eco.coins||0);
  const [sel,setSel]=useState(null);
  const [hoverName,setHoverName]=useState(null);
  const camApi=useRef(null);
  const tot=cur.cap+standExtra(ext);
  const K8=["n","s","e","w","ne","nw","sw","se"];
  const TIER8=K8.every(kk=>(((ext.stands||{})[kk])||0)>=5);
  const hasT2=!!ext.tier2;
  function testAllFive(){ setEco(e=>({...e,ext:{...(e.ext||{}),stands:{n:5,s:5,e:5,w:5,ne:5,nw:5,sw:5,se:5}}})); }
  function testAllTen(){ setEco(e=>({...e,ext:{...(e.ext||{}),tier2:1,stands:{n:10,s:10,e:10,w:10,ne:10,nw:10,sw:10,se:10}}})); }
  // vues supporters : assis DANS le gradin, calculé sur la vraie géométrie du stade
  const HBv=6.5+lvl*1.5;
  function seatCam(k,az,addD){
    const sl=(((ext.stands||{})[k])||0);
    const Hs=HBv+Math.min(sl,5)*1.1;
    let d,y;
    if(hasT2&&TIER8){ // rangée haute de l'étage 2, surélevée
      const Hu=3.2+Math.max(0,sl-5)*1.1;
      y=WALL+Hs+1.6+WALL+Hu*0.55+3.2;
      d=addD+(ROWS/2)*DEPTH+ROWS*DEPTH*0.55;
    } else { // fond du premier étage, surélevé
      y=4.8+0.85*Hs;
      d=addD+ROWS*DEPTH*0.85;
    }
    const dy=Math.max(2,y-2.5);
    return [az,Math.atan2(d,dy),Math.hypot(d,dy)];
  }
  const Hw=HBv+Math.min((((ext.stands||{})["w"])||0),5)*1.1;
  const vipD=13.5+2.4*DEPTH, vipY=WALL+3*(Hw/ROWS)+3.6;
  const VIEWS=[
    ["TRIBUNE SUD",...seatCam("s",0,19.5),62],
    ["TRIBUNE NORD",...seatCam("n",Math.PI,19.5),62],
    ["TRIBUNE EST",...seatCam("e",Math.PI/2,13.5),62],
    ["TRIBUNE OUEST",...seatCam("w",-Math.PI/2,13.5),62],
    ["VIRAGE NE",...seatCam("ne",2.498,21.9),62],
    ["VIRAGE SW",...seatCam("sw",-0.644,21.9),62],
    ["LOGES VIP",-Math.PI/2,Math.atan2(vipD,vipY-2.5),Math.hypot(vipD,vipY-2.5),58],
    ["BORD PELOUSE",0,1.32,12,58],
    ["VUE AÉRIENNE",0.6,0.18,150,40]
  ];
  useEffect(()=>{ const prev=(document.body.style&&document.body.style.overflow)||""; try{ document.body.style.overflow="hidden"; }catch(e){} return ()=>{ try{ document.body.style.overflow=prev; }catch(e){} }; },[]);
  function pickZone(k){ setSel(k); }
  function buyFac(k){
    const f=FACILITIES[k];
    setEco(e=>{ const fl=(e.ext&&e.ext[k])||0; if(fl>=f.max) return e; return {...e,ext:{...(e.ext||{}),[k]:fl+1}}; });
  }
  function buyStand(k){
    setEco(e=>{ const st={...(((e.ext||{}).stands)||{})};
      if((st[k]||0)>=10) return e;
      if((st[k]||0)>=5){
        const K8=["n","s","e","w","ne","nw","sw","se"];
        if(!K8.every(kk=>((st[kk]||0)>=5))) return e;
        if(!e.ext||!e.ext.tier2) return e;
      }
      return {...e,ext:{...(e.ext||{}),stands:{...st,[k]:(st[k]||0)+1}}}; });
  }
  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto stadium-noscroll" style={{background:"linear-gradient(180deg,#020617,#111827 55%,#1e1b4b)",scrollbarWidth:"none",msOverflowStyle:"none",overscrollBehavior:"contain"}} onClick={onClose}>
      <style>{`.stadium-noscroll::-webkit-scrollbar{display:none}`}</style>
      <div className="min-h-full flex items-center justify-center p-4" onClick={(e)=>e.stopPropagation()}>
        <div className="w-full max-w-xl p-6 rounded-3xl" style={{background:"rgba(15,23,42,.6)",border:"1px solid rgba(255,255,255,.12)",boxShadow:"0 20px 60px rgba(0,0,0,.6)"}}>
          <div className="flex items-center justify-between mb-3">
            <div className="text-2xl font-black text-white">GAB ARENA — DÉVELOPPEMENT</div>
            <button onClick={onClose} className="px-4 py-2 rounded-full text-[13px] font-black border transition-all hover:scale-105 active:scale-95" style={{background:"linear-gradient(90deg,#dc2626,#f59e0b)",color:"#fff",borderColor:"rgba(255,255,255,.5)",boxShadow:"0 0 14px rgba(245,158,11,.4)"}}>FERMER</button>
          </div>
          <div className="relative rounded-2xl overflow-hidden" style={{height:520,background:"#020617",border:"1px solid rgba(255,255,255,.15)",boxShadow:"0 12px 34px rgba(0,0,0,.55)"}}>
            <StadiumCanvas lvl={lvl} ext={ext} sel={sel} onPick={pickZone} onHover={setHoverName} apiRef={camApi}/>
            {hoverName&&(
              <div className="absolute top-2 z-10" style={{left:"50%",transform:"translateX(-50%)",pointerEvents:"none"}}>
                <span className="px-3 py-1 rounded-full text-[10px] font-black" style={{background:"rgba(0,0,0,.55)",color:"#fde68a",border:"1px solid rgba(251,191,36,.5)"}}>{hoverName}</span>
              </div>
            )}
            <div className="absolute top-2 right-2 z-10" style={{cursor:"pointer"}} onClick={()=>pickZone("stadium")} title="Développement du stade (palier)">
              <span className="px-2.5 py-1 rounded-full text-[9px] font-black" style={{background:"rgba(0,0,0,.4)",color:"#fbbf24",border:"1px solid rgba(251,191,36,.4)"}}>{tot.toLocaleString("fr-FR")} PLACES</span>
            </div>
            <div className="absolute inset-0 pointer-events-none" style={{boxShadow:"inset 0 0 60px rgba(0,0,0,.55)",borderRadius:"1rem"}}/>
            <div className="absolute bottom-1.5 z-10 flex gap-1 flex-wrap justify-center" style={{left:90,right:90}}>
              {VIEWS.map(p=>(
                <button key={p[0]} onClick={()=>{ if(camApi.current) camApi.current.go(p[1],p[2],p[3],p[4]); }} className="px-2 py-0.5 rounded-full text-[8px] font-black border transition-all active:scale-95" style={{background:"rgba(0,0,0,.45)",color:"#fde68a",borderColor:"rgba(251,191,36,.35)"}}>{p[0]}</button>
              ))}
            </div>
            {TIER8&&!hasT2&&(
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2" style={{pointerEvents:"none"}}>
                <button onClick={()=>setEco(e=>({...e,ext:{...(e.ext||{}),tier2:1}}))} className="px-6 py-3 rounded-full text-[15px] font-black transition-all active:scale-95" style={{pointerEvents:"auto",background:"linear-gradient(90deg,#f59e0b,#fbbf24)",color:"#1a1206",boxShadow:"0 0 26px rgba(251,191,36,.7)",animation:"packpulse 1.2s ease-in-out infinite"}}>PASSER AU RANG 2 · GRATUIT</button>
                <span className="px-3 py-1 rounded-full text-[10px] font-black" style={{background:"rgba(0,0,0,.6)",color:"#fde68a",border:"1px solid rgba(251,191,36,.5)"}}>UN ÉTAGE DE PLUS SUR TOUT LE STADE — LIVRÉ EN TRAVAUX, FINI AU FUR ET À MESURE DES AMÉLIORATIONS</span>
              </div>
            )}
          </div>
          {/* PANNEAU CONTEXTUEL : PALIER DU STADE (compteur de places cliquable) */}
          {sel==="stadium"&&(()=>{const maxed=!next;return (
            <div className="rounded-2xl px-4 py-3 mb-3 mt-3" style={{background:"linear-gradient(160deg,rgba(180,83,9,.35),rgba(0,0,0,.35))",border:"1.5px solid rgba(251,191,36,.7)",boxShadow:"0 0 18px rgba(251,191,36,.3)"}}>
              <div className="text-[10px] font-black tracking-widest text-amber-200/70">DÉVELOPPEMENT DU STADE</div>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <div className="text-lg font-black text-white">{cur.n.toUpperCase()}<span className="ml-2 text-[12px]" style={{color:"#fde68a"}}>{"★".repeat(lvl+1)}{"☆".repeat(4-lvl)}</span></div>
                  <div className="text-[11px] font-bold text-white/70">{tot.toLocaleString("fr-FR")} places · primes ×{String(cur.mult).replace(".",",")}{maxed?"":" → "+next.cap.toLocaleString("fr-FR")+" places · ×"+String(next.mult).replace(".",",")}</div>
                </div>
                {maxed?(
                  <span className="text-[10px] font-black px-4 py-2 rounded-full" style={{background:"rgba(52,211,153,.25)",color:"#6ee7b7"}}>STADE AU SOMMET — 110 000 PLACES, PRIMES ×1,75</span>
                ):(
                  <button onClick={()=>setEco(e=>{ return {...e,stadium:lvl+1}; })} className="px-5 py-2.5 rounded-full text-[12px] font-black transition-all active:scale-95" style={{background:"linear-gradient(90deg,#059669,#34d399)",color:"#04120b",boxShadow:"0 0 16px rgba(52,211,153,.4)"}}>AGRANDIR · GRATUIT (TEST)</button>
                )}
              </div>
            </div>
          );})()}
          {/* PANNEAU CONTEXTUEL : TRIBUNE */}
          {sel&&sel.indexOf("stand-")===0&&(()=>{const k=sel.slice(6);const def=STANDS_DEF.find(d=>d.k===k);const sl=((ext.stands||{})[k])||0;const base=standBaseSplit(cur.cap)[k];const seats=base+sl*def.per;const maxed=sl>=def.max;
            const K8=["n","s","e","w","ne","nw","sw","se"];
            const TIER8=K8.every(kk=>(((ext.stands||{})[kk])||0)>=5);
            return (
            <div className="rounded-2xl px-4 py-3 mb-3 mt-3" style={{background:"linear-gradient(160deg,rgba(180,83,9,.35),rgba(0,0,0,.35))",border:"1.5px solid rgba(251,191,36,.7)",boxShadow:"0 0 18px rgba(251,191,36,.3)"}}>
              <div className="text-[10px] font-black tracking-widest text-amber-200/70">TRIBUNE SÉLECTIONNÉE</div>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <div className="text-lg font-black text-white">{def.name}<span className="ml-2 text-[12px]" style={{color:"#fde68a"}}>{(sl>5&&TIER8)?"ÉTAGE 2 · ":null}{"★".repeat(sl)}{"☆".repeat(def.max-sl)}</span></div>
                  <div className="text-[11px] font-bold text-white/70">{seats.toLocaleString("fr-FR")} PLACES ({base.toLocaleString("fr-FR")} de base + {(sl*def.per).toLocaleString("fr-FR")} d'extension) · niveau {sl}/{def.max}{(sl>5&&TIER8)?" · ÉTAGE 2 ACTIF":""}</div>
                </div>
                {maxed?(
                  <span className="text-[10px] font-black px-4 py-2 rounded-full" style={{background:"rgba(52,211,153,.25)",color:"#6ee7b7"}}>ÉTAGE 2 AU MAXIMUM — TRIBUNE AU SOMMET</span>
                ): sl===5&&!TIER8?(
                  <span className="text-[10px] font-black px-4 py-2 rounded-full text-center" style={{background:"rgba(100,116,139,.3)",color:"#cbd5e1"}}>ÉTAGE 2 VERROUILLÉ — passe les 8 sections au niveau 5</span>
                ): sl===5&&!hasT2?(
                  <span className="text-[10px] font-black px-4 py-2 rounded-full text-center" style={{background:"rgba(251,191,36,.22)",color:"#fde68a"}}>RANG 2 DISPONIBLE — clique le bouton central « PASSER AU RANG 2 »</span>
                ):(
                  <button onClick={()=>buyStand(k)} className="px-5 py-2.5 rounded-full text-[12px] font-black transition-all active:scale-95" style={{background:"linear-gradient(90deg,#059669,#34d399)",color:"#04120b",boxShadow:"0 0 16px rgba(52,211,153,.4)"}}>+{def.per.toLocaleString("fr-FR")} PLACES — GRATUIT (TEST)</button>
                )}
              </div>
            </div>
            );})()}
          {/* PANNEAU CONTEXTUEL : ÉQUIPEMENT (loges, écran, banc, pelouse, toiture) */}
          {sel&&FACILITIES[sel]&&(()=>{const f=FACILITIES[sel];const fl=ext[sel]||0;const maxed=fl>=f.max;
            return (
            <div className="rounded-2xl px-4 py-3 mb-3 mt-3" style={{background:"linear-gradient(160deg,rgba(180,83,9,.35),rgba(0,0,0,.35))",border:"1.5px solid rgba(251,191,36,.7)",boxShadow:"0 0 18px rgba(251,191,36,.3)"}}>
              <div className="text-[10px] font-black tracking-widest text-amber-200/70">ZONE SÉLECTIONNÉE</div>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <div className="text-lg font-black text-white">{f.name}<span className="ml-2 text-[12px]" style={{color:"#fde68a"}}>{"★".repeat(fl)}{"☆".repeat(f.max-fl)}</span></div>
                  <div className="text-[11px] font-bold text-white/70">{maxed?f.desc[fl-1]:f.desc[fl]} · niveau {fl}/{f.max}</div>
                </div>
                {maxed?(
                  <span className="text-[10px] font-black px-4 py-2 rounded-full" style={{background:"rgba(52,211,153,.25)",color:"#6ee7b7"}}>AU MAXIMUM</span>
                ):(
                  <button onClick={()=>buyFac(sel)} className="px-5 py-2.5 rounded-full text-[12px] font-black transition-all active:scale-95" style={{background:"linear-gradient(90deg,#059669,#34d399)",color:"#04120b",boxShadow:"0 0 16px rgba(52,211,153,.4)"}}>AMÉLIORER · GRATUIT (TEST)</button>
                )}
              </div>
            </div>
            );})()}
          <div className="flex items-center justify-between mt-1 flex-wrap gap-2">
            <div className="text-[11px] font-bold text-white/50">{sel?(<button onClick={()=>setSel(null)} className="underline" style={{color:"#fbbf24"}}>Fermer la zone</button>):("Toutes les améliorations du stade sont gratuites pendant le test.")}</div>
            <div className="flex items-center gap-2 flex-wrap">
              <button onClick={testAllFive} className="px-3 py-1.5 rounded-full text-[10px] font-black border transition-all active:scale-95" style={{background:"rgba(56,189,248,.16)",color:"#7dd3fc",borderColor:"rgba(56,189,248,.45)"}}>TEST · METTRE LES 8 TRIBUNES AU NIVEAU 5</button>
              <button onClick={testAllTen} className="px-3 py-1.5 rounded-full text-[10px] font-black border transition-all active:scale-95" style={{background:"rgba(52,211,153,.16)",color:"#6ee7b7",borderColor:"rgba(52,211,153,.45)"}}>TEST · METTRE LES 8 TRIBUNES AU NIVEAU 10</button>
              <span className="text-[12px] font-black text-amber-300 flex items-center gap-2"><Coin s={16}/>{coins.toLocaleString("fr-FR")} CRÉDITS</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
