// Düşman arabasını gasp etme: çalışanı sürersin, pert olanı halatla çekersin; Usta Cemal tamir eder, sanayide satarsın
import * as THREE from 'three';
import {g,P,SV,ev,saveGame,dropCar,enterCar} from './game.js';import {T,rmCar,carFx} from './trafik.js';import {net} from './net.js';import {makeVeh,poseCarC,CARS,CK} from './tasit.js';import {info} from './arac.js';import {hitWorld,hitCars} from './surus.js';import {city,groundY} from './city.js';import {US} from './tamir.js';import {play} from './audio.js';import {KEYN,S} from './settings.js';
const D=(p,x=P.x,z=P.z)=>Math.hypot(p.x-x,p.z-z),cl=(x,a,b)=>x<a?a:x>b?b:x,wrap=a=>{a=(a+Math.PI)%(2*Math.PI);return a<0?a+Math.PI:a-Math.PI},tl=n=>Math.round(n).toLocaleString('tr-TR')+' ₺';
const DEG={yigit:14000,poyraz:24000,zipkin:20000,emektar:17000,pera:34000,kara:55000,boran:75000,ates:110000,sultan:160000},IP=2.5;
const uygun=c=>!!(c&&c.ai&&c.ro===1&&!c.pol&&!c.gone&&!c.wr&&(c.out||c.cd<=0&&c.cs<=0)&&Math.abs(c.v)<2),bozukMu=c=>c.pt||c.hp<=0;
export const durum=c=>bozukMu(c)?0:cl(c.hp/(c.mh||CARS[c.k].can),0,1);
const yakinDus=(r=3.4)=>{let b=null,bd=r;for(const c of T.cars.values())if(uygun(c)&&D(c)<bd){bd=D(c);b=c}return b};
const cekici=()=>P.car&&!P.car.t&&!P.car.wr&&!P.car.pt?P.car:null;
let bek=0;
// ---------- gasp: kurucu arabayı verir
const ver=(id)=>{const c=T.cars.get(id);if(!uygun(c))return null;const d=[c.k,c.mod||c.C.mod,Math.round(c.x*100)/100,Math.round(c.z*100)/100,Math.round(c.yaw*1000)/1000,Math.round(durum(c)*100)];rmCar(c);return d};
const iste=(c,m)=>{if(g.time-bek<1.2)return;bek=g.time;if(g.host){const d=ver(c.id);d?al(m,d):0}else ev('gsp',c.id,m)};
export function gaspEv(r,t,a,b){if(t==='gsp'){if(!g.host)return;const d=ver(+a);ev('gspr',r.id,[b===1?1:0,...(d||[])])}
  if(t==='gspr'&&a===net.me&&Array.isArray(b)){const[m,k,mod,x,z,y,h]=b;if(!CK.includes(k)||!/^\d{7,8}[0-9a-z]{0,19}$/.test(mod)||![x,z,y,h].every(v=>typeof v==='number'&&isFinite(v))){g.ui.note('Araba gitmiş','bad');return}al(m,[k,mod,x,z,y,cl(h,0,100)])}}
function yap(d){const[k,mod,x,z,yaw,h]=d,c=makeVeh(0,k,mod);Object.assign(c,{x,z,yaw,hp:CARS[k].can*h/100,pt:h<1?1:0,cal:1,kon:0});g.gfx.scene.add(c.m);poseCarC(c,.1,false);return c}
// elimdeki gasplı araba yok olmasın: kenarda bekler
export function calBirak(){const c=P.car;if(!c||!c.cal||c.wr||P.hal)return false;P.hal={c,bag:0};c.kon=0;c.rid=0;if(g.mir)g.mir.at(null);P.wh=null;P.car=null;return true}
function al(m,d){const c=yap(d);if(m===1){if(P.hal)halSil();P.hal={c,bag:1,t:P.car};bagla();return}const eski=P.car;if(eski&&!calBirak())dropCar();P.car=c;P.kasT=g.time;if(!P.dead&&!P.inCar&&D(c)<8)enterCar();g.ui.note('Arabayı gasp ettin · durumu %'+d[5]);setTimeout(()=>g.ui.note('Oto Sanayi\'de Usta Cemal\'e götür: tamir ettir, sat (haritada S)'),2600)}
function bagla(){const h=P.hal,t=cekici();if(!h||!t)return;h.bag=1;h.t=t;play('teneke',{g:.5,r:.8});play('slide',{g:.4,r:.6});if(!g.halN){g.halN=1;setTimeout(()=>g.ui.note('Ani kalkma, halat kopar. Oto Sanayi haritada S'),2600)}g.ui.note('Halat bağlandı. Arabana bin, yavaş yavaş çek')}
export function halSil(){const h=P.hal;if(!h)return;g.gfx.scene.remove(h.c.m);h.c.C&&h.c.C.birak();P.hal=null}
// F: gasp et, halat bağla, bekleyen arabaya bin. true: iş görüldü
export function gaspF(){if(P.dead||P.inCar)return false;const c=yakinDus(),h=P.hal,own=P.car&&!P.car.wr?D(P.car):99;
  if(h&&D(h.c)<3.4&&(!c||D(h.c)<D(c))&&D(h.c)<own-.3){if(h.bag){h.bag=0;play('slide',{g:.4,r:1.2});g.ui.note('Halatı çözdün');return true}if(bozukMu(h.c)){if(!cekici()||D(P.car,h.c.x,h.c.z)>15)g.ui.note('Arabanı yanına çek, sonra halatı bağla','bad');else bagla();return true}const e=P.car;P.hal=null;if(e){if(e.cal)P.hal={c:e,bag:0},P.car=null;else dropCar()}P.car=h.c;enterCar();return true}
  if(!c||D(c)>own-.3)return false;if(bozukMu(c)){if(P.hal){g.ui.note('Zaten çektiğin bir araba var','bad');return true}if(!cekici()||D(P.car,c.x,c.z)>15){g.ui.note('Bu araba pert. Kendi arabanı yanına çek, halatla bağla','bad');return true}iste(c,1);return true}iste(c,0);return true}
export function gaspTip(){const F=KEYN(S.keys.veh),c=yakinDus(),h=P.hal,own=P.car&&!P.car.wr?D(P.car):99;if(h&&D(h.c)<3.4&&D(h.c)<own-.3&&(!c||D(h.c)<D(c)))return h.bag?F+': Halatı çöz':bozukMu(h.c)?F+': Halatla arabana bağla':F+': Gasp ettiğin arabaya bin';
  if(!c||D(c)>own-.3)return'';return bozukMu(c)?F+': '+CARS[c.k].name+' pert, halatla bağla':F+': '+CARS[c.k].name+' gasp et · durumu %'+Math.round(durum(c)*100)}
// ---------- çekme: arka araba halatın ucunda yuvarlanır
let RP=null;function ip(i,a,b,gor){if(!RP){const G=new THREE.CylinderGeometry(.026,.026,1,7);G.rotateX(Math.PI/2);RP=new THREE.InstancedMesh(G,new THREE.MeshStandardMaterial({color:'#c9a35a',roughness:.95}),40);RP.frustumCulled=false;RP.castShadow=true;g.gfx.scene.add(RP)}
  const M=new THREE.Matrix4(),q=new THREE.Quaternion(),Z=new THREE.Vector3(0,0,1),d=new THREE.Vector3(),m=new THREE.Vector3(),s=new THREE.Vector3(),L=gor?Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z):0,sag=Math.max(.02,(IP+.12-L)*.55),pt=t=>new THREE.Vector3(a.x+(b.x-a.x)*t,Math.max(a.y+(b.y-a.y)*t-sag*4*t*(1-t)*.5,.02+Math.min(a.y,b.y)-.36),a.z+(b.z-a.z)*t);
  for(let j=0;j<10;j++){if(!gor){M.makeScale(0,0,0)}else{const u=pt(j/10),v=pt((j+1)/10);d.subVectors(v,u);const l=d.length()||.001;q.setFromUnitVectors(Z,d.divideScalar(l));m.addVectors(u,v).multiplyScalar(.5);M.compose(m,q,s.set(1,1,l*1.04))}RP.setMatrixAt(i*10+j,M)}RP.instanceMatrix.needsUpdate=true}
const uc=(c,k)=>{const L=info(c.k).L-.05;return{x:c.x+Math.sin(c.yaw)*L*k,y:(c.y||0)+.36,z:c.z+Math.cos(c.yaw)*L*k}};
export function stepHal(dt){const h=P.hal;let i=0;if(h){const c=h.c,t=P.car,L=info(c.k).L;if(h.bag&&(h.t!==t||!t||t.wr))h.bag=0;const x0=c.x,z0=c.z,s=Math.sin(c.yaw),k=Math.cos(c.yaw);
    let v=(c.v||0)*Math.exp(-dt*(h.bag?.7:2.4));if(Math.abs(v)<.04)v=0;c.x+=s*v*dt;c.z+=k*v*dt;
    if(h.bag){const H=uc(t,-1),F=uc(c,1),bx=c.x-Math.sin(c.yaw)*L*.62,bz=c.z-Math.cos(c.yaw)*L*.62,dx=F.x-H.x,dz=F.z-H.z,d=Math.hypot(dx,dz)||.01;let fx=F.x,fz=F.z;const m=d>IP?IP:d<.9?.9:0;if(d>IP+3.2){h.bag=0;play('teneke',{g:.6,r:1.4});g.ui.note('Halat koptu. Arabaya yaklaş, yeniden bağla','bad')}
      else if(m){fx=H.x+dx/d*m;fz=H.z+dz/d*m;c.yaw=Math.atan2(fx-bx,fz-bz);c.x=fx-Math.sin(c.yaw)*L;c.z=fz-Math.cos(c.yaw)*L;if(d>IP&&P.inCar&&P.drv){t.v*=Math.exp(-dt*.16);if(t.v>14.5)t.v+=(14.5-t.v)*Math.min(1,dt*3)}}}
    if(c.x!==x0||c.z!==z0){const q={k:c.k,x:c.x,z:c.z,yaw:c.yaw,v:0,vy:0,r:0};hitWorld(q);c.x=q.x;c.z=q.z;for(const o of T.cars.values())hitCars(c,o)}
    const vv=((c.x-x0)*Math.sin(c.yaw)+(c.z-z0)*Math.cos(c.yaw))/Math.max(dt,.001);c.v=h.bag?cl(vv,-16,16):v;const st=h.bag?cl(wrap(Math.atan2(uc(t,-1).x-uc(c,1).x,uc(t,-1).z-uc(c,1).z)-c.yaw),-.6,.6):0;c.st+=(st-c.st)*Math.min(1,dt*5);
    const d=D(c,g.gfx.cam.position.x,g.gfx.cam.position.z);c.m.visible=d<260;c.C.lod(d<34?0:1);poseCarC(c,dt,false);carFx(c,dt,d);if(h.bag){ip(i++,uc(t,-1),uc(c,1),1)}}
  for(const r of g.rem.values()){const h=r.hl;if(!h)continue;const c=h.c,k=1-Math.exp(-dt*9);if(Math.hypot(c.x-h.x,c.z-h.z)>10){c.x=h.x;c.z=h.z;c.yaw=h.yaw}const x0=c.x,z0=c.z;c.x+=(h.x-c.x)*k;c.z+=(h.z-c.z)*k;c.yaw+=wrap(h.yaw-c.yaw)*k;c.v=((c.x-x0)*Math.sin(c.yaw)+(c.z-z0)*Math.cos(c.yaw))/Math.max(dt,.001);const d=D(c,g.gfx.cam.position.x,g.gfx.cam.position.z);c.m.visible=d<200;c.C.lod(d<34?0:1);poseCarC(c,dt,false);carFx(c,dt,d);if(h.bag&&r.car&&i<4)ip(i++,uc(r.car,-1),uc(c,1),1)}
  if(RP)for(let j=i;j<4;j++)if((RP.son|0)>j)ip(j,null,null,0);if(RP)RP.son=i}
export const halPaket=d=>{const h=P.hal;if(!h)return;const c=h.c;d.hl=[CK.indexOf(c.k),c.mod||c.C.mod,Math.round(c.x*50),Math.round(c.z*50),Math.round(c.yaw*200),h.bag?1:0,c.pt?0:Math.round(durum(c)*100)]};
export function halOku(r,d){const a=d.hl;if(!Array.isArray(a)||!CK[a[0]]||!/^\d{7,8}[0-9a-z]{0,19}$/.test(a[1])||!a.slice(2).every(v=>isFinite(+v))){halTemiz(r);return}const k=CK[a[0]];if(r.hl&&(r.hl.c.k!==k||r.hl.m!==a[1]))halTemiz(r);const x=a[2]/50,z=a[3]/50,yaw=a[4]/200;if(!r.hl){const c=makeVeh(0,k,a[1]);Object.assign(c,{x,z,yaw});g.gfx.scene.add(c.m);r.hl={c,m:a[1]}}Object.assign(r.hl,{x,z,yaw,bag:a[5]?1:0});r.hl.c.hp=CARS[k].can*a[6]/100;r.hl.c.pt=a[6]<1?1:0}
export const halTemiz=r=>{if(r&&r.hl){g.gfx.scene.remove(r.hl.c.m);r.hl.c.C&&r.hl.c.C.birak();r.hl=null}};
// ---------- Usta Cemal: tamir, satış, garaja katma
const liste=()=>[P.car&&P.car.cal&&!P.car.wr?P.car:null,P.hal&&P.hal.c].filter(c=>c&&US.x!=null&&D(c,US.x,US.z)<26);
export const cemalCal=()=>US.p&&liste().length>0;
const deger=(c,d=durum(c))=>Math.round(DEG[c.k]*(d<=0?.15:.25+.75*d)/10)*10,tamirP=c=>Math.round(DEG[c.k]*((1-durum(c))*.28+(bozukMu(c)?.08:0))/10)*10,ruhsat=c=>Math.round((CARS[c.k].price||140000)*.6/1000)*1000;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
function gitti(c){if(P.hal&&P.hal.c===c){halSil();return}if(P.car===c){if(g.mir)g.mir.at(null);P.wh=null;g.gfx.scene.remove(c.m);c.C&&c.C.birak();P.car=null}}
export function gaspPencere(B,yaz,kapat){const yen=()=>gaspPencere(B,yaz,kapat);yaz(tl(SV.money));B.innerHTML='';const L=liste();if(!L.length){B.append(el('p','mgd','Gasp ettiğin arabayı dükkânın önüne çek.'));return}
  for(const c of L){const d=durum(c),r=el('div','cnr'),a=el('div');a.append(el('strong','',CARS[c.k].name),el('small','',bozukMu(c)?'Pert, motor çalışmıyor':'Durumu %'+Math.round(d*100)));r.append(a);const bt=(t,f,ok=1,k='')=>{const b=el('button','sm '+k,t);b.disabled=!ok;b.onclick=()=>{f();saveGame();yen()};r.append(b)};
    if(d<.97){const p=tamirP(c);bt('Tamir ettir, '+tl(p),()=>{SV.money-=p;c.hp=CARS[c.k].can;c.pt=0;c.yn=0;c.bu=0;play('cash',{g:.6});play('teneke',{g:.5,d:.2});g.ui.note('Usta Cemal: Motoru topladım, sıfır gibi. Şimdi eder '+tl(deger(c)))},SV.money>=p,'ana')}
    bt((d<.97?'Böyle sat, ':'Sat, ')+tl(deger(c)),()=>{const n=deger(c);if(P.inCar&&P.car===c)return;gitti(c);SV.money+=n;SV.gsp=(SV.gsp|0)+1;play('cash');g.ui.banner('Araba satıldı','+'+tl(n)+(P.car?'':' · '+KEYN(S.keys.call)+' ile kendi arabanı çağır'),'ok');if(!liste().length)kapat()},1,d<.97?'':'ana');
    if(d>=.97&&!SV.mods[c.k]){const p=ruhsat(c);bt('Ruhsat çıkar, garajına kat, '+tl(p),()=>{SV.money-=p;SV.mods[c.k]=c.mod||c.C.mod;gitti(c);play('cash');g.ui.banner(CARS[c.k].name+' artık senin','Garajdan seçip kullanabilirsin','ok');if(!liste().length)kapat()},SV.money>=p)}
    B.append(r)}
  B.append(el('p','mgd','Tamirli araba çok daha pahalıya gider. Hurda hâliyle parçasına sayarlar.'))}
