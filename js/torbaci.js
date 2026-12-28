// Torbacılar: köşelerde, aralarda durur; seni görünce kaçar. Yakala, üstünü ara, malı mazgala dök
import * as THREE from 'three';
import {g,P,SV,ev,allP,payOne,insideVen} from './game.js';import {T} from './trafik.js';import {net2} from './surus.js';import {city} from './city.js';import {inMah} from './mahalle.js';import {play} from './audio.js';
const R=Math.random,TB_LK=5,EN=4;let t0=4;const uz=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const TBI=new Set(); // haritada kırmızı nokta olacaklar (herkeste)
const L=()=>[...T.peds.values()].filter(p=>p.tb);
const bos=(x,z,r)=>{let ok=true;city.solid.near(x,z,r,w=>{if(w.y1>.25&&w.y0<1.2){const ex=w.x1-w.x0,ez=w.z1-w.z0,l=ex*ex+ez*ez||1,t=Math.max(0,Math.min(1,((x-w.x0)*ex+(z-w.z0)*ez)/l));if(Math.hypot(x-w.x0-ex*t,z-w.z0-ez*t)<r)ok=false}});return ok};
function dogur(A){const N=net2.N,D=city.D;for(let i=0;i<40;i++){const p=A[Math.floor(R()*A.length)],a=R()*6.28,r=60+R()*170,n=Math.floor(R()*N.length);let b=-1,bd=30;for(let k=0;k<N.length;k++){const q=N[k];if(!q.ok||!q.e.length)continue;const d=Math.hypot(q.x-p.x-Math.sin(a)*r,q.z-p.z-Math.cos(a)*r);if(d<bd&&(q.e.length!==2||R()<.3)){bd=d;b=k}}if(b<0)continue;const q=N[b],E=q.e.filter(e=>N[e[0]].ok);if(!E.length)continue;
    const e=E[Math.floor(R()*E.length)],m=N[e[0]],t=Math.min(.45,(3+R()*4)/e[1]),sd=R()<.5?1:-1,o=e[2].w/2+.95,x=q.x+(m.x-q.x)*t-(m.z-q.z)/e[1]*o*sd,z=q.z+(m.z-q.z)*t+(m.x-q.x)/e[1]*o*sd,Q={x,z};
    if(x>1080||Math.abs(x)>D.hx-20||Math.abs(z)>D.hz-20||inMah(x,z,12)||insideVen(x,z,-2)||!bos(x,z,.4)||city.solid.icinde(x,z,.2,1.5)||A.some(p=>uz(p,Q)<48||uz(p,Q)<80&&city.solid.los(p.x,1.6,p.z,x,1.2,z))||L().some(q=>uz(q,Q)<70))continue;
    let id=0;for(let k=89;k>0;k--)if(!T.peds.has(k)){id=k;break}if(!id)return;T.peds.set(id,{id,ped:1,tb:1,lk:TB_LK,hp:55,x,z,yaw:Math.atan2(q.x-x,q.z-z)+(R()-.5),st:1,nd:[b,e[0]],i:0,sd,sp:1.1,wt:0,d:0,yw:0,ev:[x,z]});return}}
export function stepTorba(dt){if(g.host){t0-=dt;if(t0<=0){t0=9;const A=allP();if(A.length&&L().filter(p=>p.d<2).length<EN)dogur(A)}TBI.clear();for(const p of L())if(p.d<2)TBI.add(p.id)}}
export const torbaPak=()=>[...TBI],torbaOku=a=>{TBI.clear();if(Array.isArray(a))for(const i of a.slice(0,8))if(isFinite(+i))TBI.add(+i)};
// kurucu: true dönerse yayanın geri kalanı çalışmaz. d: 0 bekler, 1 kaçar, 2 yakalandı, 3 bırakıldı
export function tbAdim(p,dt,rm){const A=allP();let b=null,bd=1e9;for(const a of A){const d=uz(a,p);if(d<bd){bd=d;b=a}}
  if(p.d===2){p.st=3;p.kt+=dt;if(p.kt>1.6&&!p.ar){p.ar=1;payOne(p.kim,Math.round((320+R()*480)/10)*10,'torba')}if(p.kt>5){p.d=3;p.tb=1;p.kt=0}return true}
  if(p.d===3){p.ft=2;p.rs=4;if(b)p.th=[b.x,b.z];p.kt+=dt;if(p.kt>8&&(bd>45||p.kt>40&&bd>14)){rm(p);return true}return false}
  if(!b){p.st=1;return true}
  let kork=0;for(const s of g.noise)if(g.time-s[3]<.3&&Math.hypot(s[0]-p.x,s[1]-p.z)<26)kork=1;const gor=bd<10&&city.solid.los(b.x,1.5,b.z,p.x,1.4,p.z);
  if(p.d===0){if(gor||kork){p.d=1;p.kt=0;p.scr=1;p.st=2}else{p.st=1;p.yw-=dt;if(p.yw<=0){p.yw=2+R()*4;p.hy=p.yaw+(R()-.5)*1.8}if(p.hy!=null)p.yaw+=(p.hy-p.yaw)*Math.min(1,dt*2);if(bd>330)rm(p);return true}}
  p.kt+=dt;p.rs=p.kt<5?5.7:p.kt<14?5.1:4.5;p.ft=2;p.th=[b.x,b.z];if(p.dus>0){p.dus-=dt;p.st=3;return true}
  p.kac=bd>85?(p.kac||0)+dt:0;if(p.kac>5){rm(p);return true}return false}
export function tbVur(p,d){if(p.d<2){if(p.d===0){p.d=1;p.kt=0}p.dus=Math.max(p.dus||0,d>30?5:3)}} // vurulan ölmez, yere çöker
const yakala=(p,kim)=>{if(!p||!p.tb||p.d>=2)return false;p.d=2;p.kt=0;p.kim=kim;p.st=3;return true};
export const tbYakin=()=>{let b=null,bd=2.1;for(const p of T.peds.values()){if(p.lk!==TB_LK||!TBI.has(p.id)||p.dead)continue;const d=Math.hypot((p.rx??p.x)-P.x,(p.rz??p.z)-P.z);if(d<bd){bd=d;b=p}}return b};
export function tbTut(p,me){play('slide',{g:.6,r:.7});play('flesh',{g:.35});P.shk=Math.max(P.shk,.25);if(g.host)yakala(p,me);else ev('tby',p.id);g.ui.note('Yakaladın! Üstünü arıyorsun…')}
export const tbEv=(r,a)=>{if(g.host)yakala(T.peds.get(+a),r.id)};
let to=null;export function torbaMesh(){if(!to){const G=new THREE.SphereGeometry(.105,10,8);G.scale(1,1.25,.7);to=new THREE.Mesh(G,new THREE.MeshStandardMaterial({color:'#121317',roughness:.28}))}const m=to.clone();m.position.set(-.27,.70,.06);m.castShadow=true;return m}
