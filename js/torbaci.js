// Torbacılar: köşelerde, aralarda durur; seni görünce kimi kaçar, çoğu bıçak çekip üstüne koşar. Yakala ya da indir
import * as THREE from 'three';
import {g,P,SV,ev,allP,payOne,insideVen,dmgPlayer,heat} from './game.js';import {T} from './trafik.js';import {net2} from './surus.js';import {city} from './city.js';import {inMah} from './mahalle.js';import {play} from './audio.js';import {Y} from './semt.js';
const R=Math.random,TB_LK=5,EN=4;let t0=4;const uz=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const TBI=new Set(); // haritada kırmızı nokta olacaklar (herkeste)
const akt=p=>!p.dead&&(p.d<2||p.d===4);
const L=()=>[...T.peds.values()].filter(p=>p.tb);
const bos=(x,z,r)=>{let ok=true;city.solid.near(x,z,r,w=>{if(w.y1>.25&&w.y0<1.2){const ex=w.x1-w.x0,ez=w.z1-w.z0,l=ex*ex+ez*ez||1,t=Math.max(0,Math.min(1,((x-w.x0)*ex+(z-w.z0)*ez)/l));if(Math.hypot(x-w.x0-ex*t,z-w.z0-ez*t)<r)ok=false}});return ok};
let gt=40;const GY=['oyun','kumar2','kok','cinar','saha'];function dogur(A){const N=net2.N,D=city.D,gen=g.time>gt&&!L().some(p=>p.gen)?1:0;if(gen)gt=g.time+150;for(let i=0;i<40;i++){const p=gen?Y[GY[Math.floor(R()*GY.length)]]:A[Math.floor(R()*A.length)],a=R()*6.28,r=gen?28+R()*45:60+R()*170,n=Math.floor(R()*N.length);let b=-1,bd=30;for(let k=0;k<N.length;k++){const q=N[k];if(!q.ok||!q.e.length)continue;const d=Math.hypot(q.x-p.x-Math.sin(a)*r,q.z-p.z-Math.cos(a)*r);if(d<bd&&(q.e.length!==2||R()<.3)){bd=d;b=k}}if(b<0)continue;const q=N[b],E=q.e.filter(e=>N[e[0]].ok);if(!E.length)continue;
    const e=E[Math.floor(R()*E.length)],m=N[e[0]],t=Math.min(.45,(3+R()*4)/e[1]),sd=R()<.5?1:-1,o=e[2].w/2+.95,x=q.x+(m.x-q.x)*t-(m.z-q.z)/e[1]*o*sd,z=q.z+(m.z-q.z)*t+(m.x-q.x)/e[1]*o*sd,Q={x,z};
    if(x>1080||Math.abs(x)>D.hx-20||Math.abs(z)>D.hz-20||inMah(x,z,12)||insideVen(x,z,-2)||!bos(x,z,.4)||city.solid.icinde(x,z,.2,1.5)||A.some(p=>uz(p,Q)<48||uz(p,Q)<80&&city.solid.los(p.x,1.6,p.z,x,1.2,z))||L().some(q=>uz(q,Q)<(gen?25:70)))continue;
    let id=0;for(let k=89;k>0;k--)if(!T.peds.has(k)){id=k;break}if(!id)return;T.peds.set(id,{id,ped:1,tb:1,lk:gen?6:TB_LK,gen,hp:gen?150:85,x,z,yaw:Math.atan2(q.x-x,q.z-z)+(R()-.5),st:1,nd:[b,e[0]],i:0,sd,sp:1.1,wt:0,d:0,yw:0,ev:[x,z]});return}}
export function stepTorba(dt){if(g.host){t0-=dt;if(t0<=0){t0=9;const A=allP();if(A.length&&L().filter(p=>akt(p)&&!p.gen).length<EN||A.length&&!L().some(p=>p.gen)&&g.time>gt)dogur(A)}TBI.clear();for(const p of L())if(akt(p))TBI.add(p.id)}}
export const torbaPak=()=>[...TBI],torbaOku=a=>{TBI.clear();if(Array.isArray(a))for(const i of a.slice(0,8))if(isFinite(+i))TBI.add(+i)};
// bıçaklı saldırı: tüm gücüyle koşar, dibine girince saplar. st 7 koşarken bıçak elde, st 8 saplama
const cek=(p,b)=>{p.d=4;p.kt=0;p.sp4=0;p.vt=.0;p.st=7;p.tik=0;p.gt=0;payOne(b.id,0,'bicak')};
const kac=p=>{p.d=1;p.kt=0;p.scr=1;p.st=2};
const arabada=b=>(g.rem.get(b.id)||P).inCar;
function saldir(p,dt,b,bd){p.kt+=dt;if(!b||arabada(b)||bd>60){kac(p);return true}
  if(p.sen>0){p.sen-=dt;p.st=7;p.sp4=0;return true}
  const a=Math.atan2(b.x-p.x,b.z-p.z);let da=(a-p.yaw+Math.PI)%6.2832;if(da<0)da+=6.2832;da-=Math.PI;p.yaw+=da*Math.min(1,dt*12);
  if(p.vt>0){const o=p.vt;p.vt-=dt;p.st=8;if(o>.30&&p.vt<=.30){if(bd<1.75)dmgPlayer(b.id,24+R()*12,p.x,p.z,-1)}if(p.vt<=0)p.bk=.28+R()*.3;if(bd>.9){p.x+=Math.sin(p.yaw)*2.4*dt;p.z+=Math.cos(p.yaw)*2.4*dt}return true}
  p.bk=Math.max(0,(p.bk||0)-dt);p.st=7;if(bd<1.45){if(p.bk<=0)p.vt=.52;return true}
  p.sp4=Math.min(p.kt<9?(p.gen?7.1:6.75):5.6,(p.sp4||0)+dt*13);const ox=p.x,oz=p.z;
  // duvar varsa yoldan dolanır
  p.gt-=dt;if(p.gt<=0){p.gt=.45;p.yol=city.solid.los(p.x,.9,p.z,b.x,.9,b.z)?null:g.nav.in(p.x,p.z)&&g.nav.in(b.x,b.z)?g.nav.path(p.x,p.z,b.x,b.z,3500):null}
  let tx=b.x,tz=b.z;if(p.yol&&p.yol.length){[tx,tz]=p.yol[0];if(Math.hypot(tx-p.x,tz-p.z)<.5){p.yol.shift();return true}}
  const dx=tx-p.x,dz=tz-p.z,l=Math.hypot(dx,dz)||1,q={x:p.x+dx/l*p.sp4*dt,z:p.z+dz/l*p.sp4*dt};city.solid.push(q,.3,.3,1.6);p.x=q.x;p.z=q.z;
  if(Math.hypot(p.x-ox,p.z-oz)<p.sp4*dt*.25){p.tik+=dt;if(p.tik>1.4){kac(p)}}else p.tik=0;return true}
// kurucu: true dönerse yayanın geri kalanı çalışmaz. d: 0 bekler, 1 kaçar, 2 yakalandı, 3 bırakıldı, 4 bıçakla saldırır
export function tbAdim(p,dt,rm){if(p.dead)return false;const A=allP();let b=null,bd=1e9;for(const a of A){const d=uz(a,p);if(d<bd){bd=d;b=a}}
  const ar=b?arabada(b):0;
  if(p.d===4)return saldir(p,dt,b,bd);
  if(p.d===2){p.st=3;p.kt+=dt;if(p.kt>1.6&&!p.ar){p.ar=1;payOne(p.kim,p.gen?6000+Math.round(R()*30)*100:Math.round((1200+R()*1800)/10)*10,'torba')}if(p.kt>5){p.d=3;p.tb=1;p.kt=0}return true}
  if(p.d===3){p.ft=2;p.rs=4;if(b)p.th=[b.x,b.z];p.kt+=dt;if(p.kt>8&&(bd>45||p.kt>40&&bd>14)){rm(p);return true}return false}
  if(!b){p.st=1;return true}
  let kork=0;for(const s of g.noise)if(g.time-s[3]<.3&&Math.hypot(s[0]-p.x,s[1]-p.z)<26)kork=1;const gor=bd<10&&city.solid.los(b.x,1.5,b.z,p.x,1.4,p.z);
  if(p.d===0){if(gor||kork){if(!ar&&bd<30&&(p.gen||(p.ad??=R())<.72))cek(p,b);else kac(p);if(p.d===4)return true}else{p.st=1;p.yw-=dt;if(p.yw<=0){p.yw=2+R()*4;p.hy=p.yaw+(R()-.5)*1.8}if(p.hy!=null)p.yaw+=(p.hy-p.yaw)*Math.min(1,dt*2);if(bd>(p.gen?700:330))rm(p);return true}}
  p.kt+=dt;p.rs=p.kt<5?5.7:p.kt<14?5.1:4.5;p.ft=2;p.th=[b.x,b.z];if(p.dus>0){p.dus-=dt;p.st=3;return true}
  p.kac=bd>85?(p.kac||0)+dt:0;if(p.kac>5){rm(p);return true}return false}
export function tbVur(p,d,by,who){p.hp-=d;
  if(p.hp<=0){p.dead=true;p.dt=0;p.st=5;p.ldx=p.x-by.x;p.ldz=p.z-by.z;TBI.delete(p.id);heat(2.5);if(who&&p.d<2||who&&p.d===4)payOne(who,p.gen?4000+Math.round(R()*20)*100:Math.round((900+R()*1500)/10)*10,'torbo');return}
  if(p.d>=2&&p.d!==4)return;p.sen=.32;p.vt=0;
  if(p.hp<30){p.d=1;p.kt=0;p.dus=6;return} // ağır yaralı: yere çöker, yakalanır
  const b=allP().find(a=>a.id===who)||allP()[0];if(b&&p.d!==4&&Math.hypot(b.x-p.x,b.z-p.z)<26&&!arabada(b))cek(p,b);else if(p.d===0)kac(p)}
const yakala=(p,kim)=>{if(!p||!p.tb||p.d>=2)return false;p.d=2;p.kt=0;p.kim=kim;p.st=3;return true};
export const tbYakin=()=>{let b=null,bd=2.1;for(const p of T.peds.values()){if(p.lk!==TB_LK&&p.lk!==6||!TBI.has(p.id)||p.dead||p.st>=7)continue;const d=Math.hypot((p.rx??p.x)-P.x,(p.rz??p.z)-P.z);if(d<bd){bd=d;b=p}}return b};
export function tbTut(p,me){play('slide',{g:.6,r:.7});play('flesh',{g:.35});P.shk=Math.max(P.shk,.25);if(g.host)yakala(p,me);else ev('tby',p.id);g.ui.note('Yakaladın! Üstünü arıyorsun…')}
export const tbEv=(r,a)=>{if(g.host)yakala(T.peds.get(+a),r.id)};
let to=null;export function torbaMesh(){if(!to){const G=new THREE.SphereGeometry(.105,10,8);G.scale(1,1.25,.7);to=new THREE.Mesh(G,new THREE.MeshStandardMaterial({color:'#121317',roughness:.28}))}const m=to.clone();m.position.set(-.27,.70,.06);m.castShadow=true;return m}

// elindeki bıçak ve saplama hareketi (herkeste)
let bc=null;export function bicakMesh(){if(!bc){const c=new THREE.MeshStandardMaterial({color:'#cfd4d8',metalness:1,roughness:.24}),k=new THREE.MeshStandardMaterial({color:'#17120e',roughness:.6});const S=new THREE.Shape();S.moveTo(0,-.014);S.lineTo(.125,-.013);S.quadraticCurveTo(.168,-.006,.185,.012);S.lineTo(.02,.014);S.lineTo(0,.014);const G=new THREE.ExtrudeGeometry(S,{depth:.0024,bevelEnabled:true,bevelSize:.001,bevelThickness:.0008,bevelSegments:1});G.translate(.055,0,-.0012);const a=new THREE.Mesh(G,c),h=new THREE.Mesh(new THREE.CapsuleGeometry(.0125,.085,4,8),k);h.rotation.z=Math.PI/2;bc=new THREE.Group();bc.add(a,h);const m=new THREE.Mesh(new THREE.BoxGeometry(.008,.040,.016),c);m.position.x=.054;bc.add(m)}return bc.clone()}
export function bicakTak(a){if(a.bic||!a.bones||!a.bones.Rha)return;a.bic=bicakMesh();a.bic.position.set(-.080,-.022,.016);a.bic.quaternion.setFromUnitVectors(new THREE.Vector3(1,0,0),new THREE.Vector3(-.78,.05,.62).normalize());a.bones.Rha.add(a.bic)}
export function bicakPoz(p,a,dt){const on=p.st===7||p.st===8;if(!a.bic){if(!on)return null;a.bic=bicakMesh();a.bic.position.set(-.080,-.022,.016);a.bic.quaternion.setFromUnitVectors(new THREE.Vector3(1,0,0),new THREE.Vector3(-.78,.05,.62).normalize());a.bones.Rha.add(a.bic)}a.bic.visible=on;if(!on){p.yt=0;return null}
  if(p.st===8&&!(p.yt>0)&&!p.y8){p.yt=.42;p.y8=1;play('yelle',{p:a.group.position,g:.5,r:1.7,ref:4})}if(p.st!==8)p.y8=0;p.yt=Math.max(0,(p.yt||0)-dt);return{g:1,l:0,r:p.yt>0?1-p.yt/.42:0}}
