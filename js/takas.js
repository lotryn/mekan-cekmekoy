// Arabaları değişmeli kullanma: şoförü olmayan arabaya binen onu sürer. İki oyuncu o anda sürdükleri arabaları takas eder,
// araba yerinden oynamaz. Asıl sahibi "sh" ile taşınır; K kendi arabanı geri getirir.
import {g,P,SV,ev,enterCar,callCar} from './game.js';import {net} from './net.js';import {makeVeh,poseCarC,CARS,CK,DEFM} from './tasit.js';import {play} from './audio.js';
let bek=null,no=Date.now()%1e7;const D=(p,x=P.x,z=P.z)=>Math.hypot(p.x-x,p.z-z);
export const surer=r=>!!(r&&r.inCar&&!r.ride&&!r.dead);
export const sahibi=c=>c&&c.shp?(g.rem.get(c.shp)||{}).name||'arkadaşın':'';
export const bendeki=()=>{for(const r of g.rem.values())if(r.car&&r.car.shp===net.me)return r;return null};
const ad=c=>c.t?'motor':CARS[c.k].name;
// paket: [no,t,model,parça,x,z,yön,can,pert,sahip,amaç]
const pak=(c,n,am)=>[n,c.t?1:0,c.t?c.mc:c.k,c.t?0:c.mod,Math.round(c.x*100)/100,Math.round(c.z*100)/100,Math.round(c.yaw*1000)/1000,c.t?1:Math.round(Math.max(0,Math.min(1,c.hp/CARS[c.k].can))*100)/100,c.pt?1:0,c.shp||net.me,am,c.kon?1:0];
const ac=a=>{if(!Array.isArray(a)||a.length!==11&&a.length!==12)return null;const[n,t,k,m,x,z,y,h,pt,sh,am,kon]=a;if(![n,x,z,y,h].every(v=>typeof v==='number'&&isFinite(v))||Math.abs(x)>1600||Math.abs(z)>1000||typeof sh!=='string'||sh.length>80)return null;if(t?!(Number.isInteger(k)&&k>=0&&k<=5):!(CK.includes(k)&&/^\d{7,8}[0-9a-z]{0,19}$/.test(m)))return null;return{n,t:t?1:0,k,m,x,z,y,h:Math.max(0,Math.min(1,h)),pt:pt?1:0,sh,am:am?1:0,kon:kon?1:0}};
function koy(o){const c=makeVeh(o.t,o.k,o.t?undefined:o.m);Object.assign(c,{x:o.x,z:o.z,yaw:o.y,v:0,vy:0,r:0,st:0,kon:o.kon?1:0});if(!o.t){c.hp=CARS[o.k].can*o.h;c.pt=o.pt;poseCarC(c,.1,false)}if(o.sh!==net.me)c.shp=o.sh;g.gfx.scene.add(c.m);P.car=c;P.takT=g.time+1.2;return c}
const birak=()=>{if(!P.car)return;g.gfx.scene.remove(P.car.m);P.car.C&&P.car.C.birak();P.wh=null;if(g.mir)g.mir.at(null);P.car=null};
// am 1: binip sür, 0: yalnızca kendi arabamı geri al
export function iste(r,am){if(bek&&g.time-bek.t<1.6)return;bek={id:r.id,n:++no,t:g.time,am};ev('tak',r.id,[bek.n,am?1:0])}
export function iade(c){if(c&&c.shp&&!c.wr&&g.rem.has(c.shp))ev('iade',c.shp,pak(c,++no,0))}
export function takEv(r,t,a,b){if(a!==net.me)return;
  if(t==='tak'){if(!Array.isArray(b)||!isFinite(b[0]))return;const c=P.car;if(!c||c.wr||P.inCar&&P.drv||b[1]&&Math.hypot(r.x-c.x,r.z-c.z)>7){ev('takr',r.id,b[0]);return}const p=pak(c,b[0],b[1]),k=r.car,al=k&&!k.wr&&!surer(r)?{t:k.t?1:0,k:k.t?k.mc:k.k,m:k.mod,x:k.x,z:k.z,y:k.yaw,h:k.t?1:k.hp/CARS[k.k].can,pt:k.pt?1:0,sh:k.shp||r.id,kon:k.kon?1:0}:null;ev('takv',r.id,p);birak();r.gec=g.time+1.2;if(al)koy(al);if(b[1])g.ui.note(r.name+' '+(c.shp===r.id?'kendi arabasına':ad(c)+' direksiyonuna')+' geçti');return}
  if(t==='takr'){if(bek&&bek.n===b){bek=null;g.ui.note('Araba şu an alınamıyor')}return}
  if(t==='takv'){const o=ac(b);if(!o||!bek||bek.n!==o.n||bek.id!==r.id)return;const am=bek.am;bek=null;if(P.inCar)return;birak();r.gec=g.time+1.2;const c=koy(o);if(am){if(D(c)<6&&!P.dead)enterCar();if(c.shp)g.ui.note(sahibi(c)+' adlı arkadaşının arabası sende')}else callCar();return}
  if(t==='iade'){const o=ac(b);if(!o||o.sh!==net.me||P.car||bendeki())return;koy(o);g.ui.note(r.name+' arabanı bıraktı')}}
export function stepTak(){g.ui.garajBek&&g.ui.garajBek();if(bek&&g.time-bek.t>2.5){bek=null;g.ui.note('Araba şu an alınamıyor')}}
