// Hikâye: ara sahneler, telefonlar, hikâye kişileri, seçim, final. Görev akışı missions.js'te durur.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {g,P,SV,saveGame,ev,setCam,allP,insideVen,exitCar} from './game.js';
import {city,groundY,nearRoad} from './city.js';
import {Actor} from './chars.js';
import {play,ctx,busOf} from './audio.js';
import {net} from './net.js';
import {EC,ECS,sevgi} from './ece.js';
import {EV,sahneOz,sahneVar,sahneSon} from './ev.js';
import {box,rod} from './mangal.js';
import {yerlestir,POZ} from './otur.js';
import {yaziSes,konusuyor} from './ses.js';
import {MIS} from './missions.js';
import {T,courier} from './trafik.js';
const V3=(x,y,z)=>new THREE.Vector3(x,y,z),PI=Math.PI,R=Math.random,sec=a=>a[Math.floor(R()*a.length)];
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
export const kimlik=()=>g.M&&g.M.ty===0&&MIS[g.M.i]?MIS[g.M.i].id:null;
const no=id=>MIS.findIndex(m=>m.id===id);
// ---- yer yardımcıları: mekân içi nokta (yerel x, z, y) ve yön (yerel bakış)
const N=(id,x,z,y=0)=>{const p=city.ven[id].W(x,z);return V3(p.x,y,p.z)},Y=(id,lx,lz)=>city.ven[id].a+Math.atan2(lx,lz);
const sira=()=>{const a=[net.me,...g.rem.keys()].map(String).sort();return Math.max(0,a.indexOf(String(net.me)))};
const dur=(p,yaw,yan=.75)=>{const i=sira();if(P.inCar)return;P.x=p.x+Math.cos(yaw)*yan*i;P.z=p.z-Math.sin(yaw)*yan*i;P.vx=P.vz=0;P.y=0;P.yaw=yaw;P.pitch=0};
const cek=(p,a,r,h)=>{const s=Math.sin(a),c=Math.cos(a),q=city.solid.ray(p.x,1.3,p.z,s,0,c,r+.3,null),k=Math.max(.8,Math.min(r,q-.25));return V3(p.x+s*k,p.y+h,p.z+c*k)};
// ---- hikâye kişileri: her karede "kim nerede olmalı" listesine göre görünür
const KISI={kadir:{ad:'Kadir',m:'ceket',t:['#26384f','#20242b']},cemal:{ad:'Usta Cemal',m:'lavuk',t:['#1d3f6e','#1b2430']},ila:{ad:'İlayda',m:'gotik'},cakil:{ad:'Çakıl',m:'genc',t:['#a8431f','#23262b']},cengo:{ad:'Cengo',m:'lavuk',t:['#3a3550','#23262b']},rifat:{ad:'Rıfat Amca',m:'kasket'},tarik:{ad:'Tarık',m:'takimli',t:['#1a1a1d','#1a1a1d']},buse:{ad:'Buse',m:'sari',t:['#7d2348',null]}};
const A={};let zorla=null,cgYer=null;
function sandalye(){const w='#6a4a2c',L=[box(.44,.04,.42,0,.45,0,w),box(.44,.44,.03,0,.74,-.20,w)];for(const i of[-1,1])for(const j of[-1,1])L.push(box(.04,.45,.04,i*.19,.225,j*.18,'#3f2b19'));return L}
let SN=null,TR=null,mt=null;const mesh=L=>{mt=mt||new THREE.MeshStandardMaterial({vertexColors:true,roughness:.75});const m=new THREE.Mesh(mergeGeometries(L.map(q=>{for(const k in q.attributes)if(!['position','normal','color'].includes(k))q.deleteAttribute(k);return q})),mt);m.castShadow=m.receiveShadow=true;m.visible=false;g.gfx.scene.add(m);return m};
const trafo=()=>[box(1.5,1.9,.9,0,1.05,0,'#7c8a80'),box(1.6,.10,1.0,0,2.02,0,'#5e6a62'),box(1.7,.12,1.1,0,.06,0,'#8d8a84'),box(.66,1.5,.03,-.36,1.02,.46,'#6b786f'),box(.66,1.5,.03,.36,1.02,.46,'#6b786f'),box(.05,.20,.05,-.07,1.0,.50,'#22262a'),box(.30,.30,.02,.36,1.35,.485,'#e8c51c'),box(.05,.16,.02,.36,1.38,.50,'#15171a',0,0,.5),box(.05,.14,.02,.37,1.28,.50,'#15171a',0,0,.5),rod(.05,1.1,-.45,2.55,0,'y','#3a3f42'),rod(.05,1.1,0,2.55,0,'y','#3a3f42'),rod(.05,1.1,.45,2.55,0,'y','#3a3f42')];
let tf=null;export const TRF=()=>{if(tf)return tf;const o=city.ven.ofis,L=[];for(const r of[42,50,36,58])for(let a=0;a<24;a++){const q=nearRoad(o.x+Math.sin(a*.2618)*r,o.z+Math.cos(a*.2618)*r,0);if(!q.r)continue;for(const s of[1,-1]){const w=(q.r.w/2+1.35)*s,p={x:q.x+q.dz*w,z:q.z-q.dx*w};let ok=!insideVen(p.x,p.z,-2);for(let e=0;e<8&&ok;e++)if(city.solid.icinde(p.x+Math.sin(e*.785)*1.1,p.z+Math.cos(e*.785)*1.1,.3,1.6))ok=false;const t={...p};city.solid.push(t,1.0,.3,1.6);if(ok&&Math.hypot(t.x-p.x,t.z-p.z)<.05)L.push(V3(p.x,0,p.z))}}
  let b=[L[0],L[1]||L[0]],bd=0;for(const p of L)for(const q of L){const d=Math.hypot(p.x-q.x,p.z-q.z);if(d<96&&d>bd){bd=d;b=[p,q]}}return tf=b};
function istenen(){if(zorla)return zorla;const o={},id=kimlik(),s=g.M?g.M.s:-1;if(!g.M&&g.prog>0&&g.prog<=no('savunma')){const p=N('us',-1.0,3.7);o.cakil={x:p.x,z:p.z,yaw:Y('us',.35,1)}}
  if(id==='basildi')o.kadir=s<1?{...yK(0)}:{...yK(1)};else if(g.prog===0)o.kadir=yK(0);else if(g.prog>no('emanet')&&!(id==='savunma'))o.kadir=yK(2);
  if(id==='kacirma'&&s<2){const p=N('depo',-7,-9);o.ila={x:p.x,z:p.z,yaw:Y('depo',0,1),sit:1,bag:1}}
  if(id==='kostebek'&&s>=4&&cgYer)o.cengo={...cgYer};return o}
const yK=i=>{const p=i===1?N('us',.4,2.2):i===2?N('us',-1.3,-2.2):N('us',1.7,1.6);return{x:p.x,z:p.z,yaw:i===1?Y('us',1,.3):i===2?Y('us',.25,1):Y('us',-1,0),yat:i===1}};
export const kayip=()=>{const k=no('kacirma');return g.prog===k&&!(kimlik()==='kacirma'&&g.M.s>1)||kimlik()==='kacirma'&&g.M.s<2};
export const cengoYok=()=>SV.cengo===2||kimlik()==='kostebek';
export const affetti=()=>SV.cengo===1;
// ---- alt yazı kutusu: telefon ya da yakındaki ses
const Q=[];let AT=0,AK=null;
export function ara(kim,L,o={}){L.forEach((t,i)=>Q.push({kim,t,ilk:i===0,tel:o.tel??1,b:i===0?(o.b??1.6):.35,f:i===L.length-1?o.f:null}))}
const sus=()=>{Q.length=0;AK=null;AT=0;const e=document.getElementById('ara');if(e)e.hidden=true};
function telefonAdim(dt){const e=document.getElementById('ara');if(!e)return;if(g.ui.open==='sahne'){e.hidden=true;return}if(AK){AT-=dt;if(AT<=0){const f=AK.f;AK=null;AT=.25;if(!Q.length||Q[0].kim!==f)e.hidden=!Q.length||Q[0].ilk;f&&f()}else if(AK)e.hidden=false;return}
  if(!Q.length){e.hidden=true;return}const q=Q[0];q.b-=dt;if(q.b>0){if(q.ilk&&q.tel&&!q.c&&q.b<1.3){q.c=1;play('tel',{g:.55})}return}Q.shift();AK=q;AT=Math.max(2.3,1.1+q.t.length*.062);e.innerHTML='';e.className=q.tel?'':'yakin';e.append(el('b','',(q.tel?'☎ ':'')+q.kim),el('span','',q.t));e.hidden=false;yaziSes(q.kim+': '+q.t,q.tel?{tel:1}:{})}
// sahnede renk biraz sararır ve solar, bitince eski haline döner
function renk(ac){const G=g.gfx,T=G.T,u=G.fin&&G.fin.uniforms;if(!T||!u)return;u.tint.value.copy(T.tint);u.sat.value=T.sat;if(ac){u.tint.value.x*=1.05;u.tint.value.z*=.89;u.sat.value*=.90}}
// ---- ara sahne: {s: söz, a: kamera başı, b: kamera sonu, k: bakılan, f: o an olan iş}
function sahne(L,o={}){sus();const sur=L.map(q=>q.d||Math.max(2.4,1.0+q.s.length*.060)),kp=[];L.forEach((q,i)=>{const e=kp[i-1];kp.push(q.a?{a:q.a,b:q.b||q.a,k:q.k,k2:q.k2||q.k}:e)});P.god=Math.max(P.god||0,sur.reduce((a,b)=>a+b,0)+2);if(o.kisi)zorla=o.kisi;P.poz='dur';g.isik=o.isik||null;
  sahneOz({sat:L.map(q=>q.s),sur,is:L.map(q=>q.f),kam:(dt,S)=>{P.poz='dur';if(o.comel)P.cr=.95;let i=Math.max(0,S.i),t=S.t;for(let j=0;j<i;j++)t-=sur[j];let bas=i;while(bas>0&&kp[bas]===kp[bas-1]){bas--;t+=sur[bas]}let top=0;for(let j=bas;j<L.length&&kp[j]===kp[bas];j++)top+=sur[j];const u=Math.min(1,t/top),e=u*u*(3-2*u),c=kp[i],w=g.time,h=(a,b)=>Math.sin(w*a+b)*.6+Math.sin(w*a*2.3+b*3)*.4;setCam(c.a.clone().lerp(c.b,e).add(V3(h(1.1,1)*.016,h(1.4,2)*.013,h(1.2,3)*.016)),c.k.clone().lerp(c.k2,e).add(V3(h(1.6,4)*.022,h(1.9,5)*.018,h(1.5,6)*.022)));renk(1)},secim:o.secim,son:()=>{renk(0);zorla=null;g.isik=null;P.god=Math.max(P.god||0,1.2);o.son&&o.son()},kapa:()=>{renk(0);zorla=null;g.isik=null;o.kapa&&o.kapa()}})}
const konusan=()=>{const e=document.getElementById('shs');const t=e?e.textContent:'';for(const k in KISI)if(t.startsWith(KISI[k].ad+':'))return k;return null};
export const sahneBitti=()=>!sahneVar();
// ---- seçim: Cengo
function cengoSec(k,uzak){if(SV.cengo&&uzak)return;SV.cengo=k;saveGame();if(!uzak)ev('hsec',k);if(k===2){SV.money+=10000;play('cash',{g:.6});g.ui.note('Cengo mahalleyi terk etti. Bıraktığı para: +10.000 ₺')}else g.ui.note('Cengo\'yu affettin. Bunu unutmayacak')}
let kz=-99;export const cengoVarsay=()=>{if(!SV.cengo)cengoSec(1)};
export function hikEv(t,a){if(t==='hsec'&&(a===1||a===2)&&(kimlik()==='kostebek'||g.time-kz<25)&&SV.cengo!==a){SV.cengo=a;saveGame();if(a===2)SV.money+=10000;if(sahneVar())sahneSon(1);g.ui.note(a===1?'Arkadaşın Cengo\'yu affetti':'Arkadaşın Cengo\'yu kovdu: +10.000 ₺')}}
// gece dışarıda yüzleri gösteren ışık
const isikV=(c,k,i=95)=>g.gfx.gece>.3?{x:c.x,y:c.y+1.0,z:c.z,tx:k.x,ty:k.y-.2,tz:k.z,i}:null;
// ---- sahneler
const S={
 basildi0(){const k=N('us',1.7,1.6),o=N('us',.1,1.6);dur(o,Y('us',1,0),-.7);const iki=[N('us',.9,4.6,1.55),N('us',.9,4.0,1.5),N('us',.95,1.6,1.30)],yk=[N('us',-.35,2.35,1.62),N('us',-.10,2.25,1.60),V3(k.x,1.52,k.z)];
  sahne([{s:' ',d:2.8,a:iki[0],b:iki[1],k:iki[2]},{s:'Kadir: On yıl be kardeşim. Bu kepengi beraber açtık, beraber indirdik.'},{s:'Kadir: Dün Karaçam\'ın adamları geldi. Haracı ikiye katlamışlar.',a:yk[0],b:yk[1],k:yk[2]},{s:'Kadir: Bir de okulun köşesinde mal satacaklarmış. Biz görmeyecekmişiz.'},{s:'Kadir: Haraca on yıl sustum. Çocuklara zehir satılmasına susmam dedim.'},
   {s:'Kadir: ...Kapıda araba mı durdu?',a:N('us',.6,-1.6,1.5),b:N('us',.5,-.6,1.45),k:N('us',.3,7,1.2),f:()=>{play('skid',{g:.5,p:N('us',0,10,.5)});setTimeout(()=>play('door',{g:.6,p:N('us',0,9,1)}),900)}},
   {s:'Karaçam\'ın adamı: Kadir! Baba\'nın selamı var!',d:2.6,f:()=>{let i=0;const f=()=>{if(i++>8)return;play('p1',{g:.7,p:N('us',0,8,1)});if(i%3===0)play('cam',{g:.6});P.shk=Math.min(1.2,(P.shk||0)+.5);setTimeout(f,110+R()*90)};setTimeout(f,900)}}])},
 basildi3(){const b=N('us',-1.05,1.75),c=N('us',-1.0,2.75),o=N('us',-.35,.85);dur(o,Y('us',-.6,.8),-.8);const B=V3(b.x,.28,b.z),C=V3(c.x,1.02,c.z);sahne([{s:'Kadir: Omzumdan yedim. Ölmem lan, korkma.',a:N('us',.9,2.5,1.25),b:N('us',.35,2.25,.85),k:B},{s:'Çakıl: Kadir abi! Abi ne oldu sana? Ambulansı aradım, geliyor!',a:N('us',.35,1.75,1.05),b:N('us',.15,1.9,1.0),k:C},{s:'Kadir: Çakıl yanında dursun ben yokken. Çenesi düşüktür ama sırtını dönebilirsin.',a:N('us',-.05,2.0,.85),b:N('us',-.2,1.95,.72),k:B},{s:'Kadir: On yıl sustuk kardeşim. Bak, susunca ne oluyor.'},{s:'Kadir: Bizim çetemiz yok, bizim sokağımız var. Sokağı geri al.',a:N('us',1.3,3.2,1.2),b:N('us',1.0,2.9,1.0),k:V3(b.x,.6,b.z)}],{comel:1,kisi:{kadir:yK(1),cakil:{x:c.x,z:c.z,yaw:Y('us',-.05,-1),cr:1}}})},
 cakil(){const c=N('us',.9,-1.0),h=N('us',-.62,-1.12),k=N('us',-.95,-.15),o=N('us',-.25,-2.05);dur(o,Y('us',-.35,.9),.8);const K={cakil:{x:c.x,z:c.z,yaw:Y('us',1,.08),yat:1},kadir:{x:k.x,z:k.z,yaw:Y('us',.35,-.9),cr:1}},H=V3(h.x,.26,h.z),KK=V3(k.x,1.12,k.z);
  sahne([{s:'Çakıl: Abi... arka kapıdan girdiler. Tuttum ama. Tuttum abi, değil mi?',a:N('us',1.2,.5,1.35),b:N('us',.55,.0,.85),k:H},{s:'Kadir: Tuttun oğlum. Tuttun. Konuşma şimdi.',a:N('us',.35,-1.25,.95),b:N('us',.2,-1.15,.95),k:KK},{s:'Çakıl: Anneme söylemeyin. Akşama sarma yapmıştı...',a:N('us',.25,-.45,.85),b:N('us',.05,-.6,.68),k:H},{s:'Çakıl: Üşüdüm be abi.'},{s:'Kadir: Çakıl... Çakıl! Bana bak lan! Bana bak!',a:N('us',.2,-1.15,.95),b:N('us',.0,-1.0,.98),k:KK},{s:' ',d:5,a:N('us',.5,-.4,1.5),b:N('us',.9,.4,2.35),k:V3(h.x,.3,h.z),k2:N('us',.0,-1.0,.2)}],{kisi:K,comel:1})},
 kostebek1(){const t=N('bar',4.42,-1.5),o=N('bar',1.7,-1.5);dur(o,Y('bar',1,0),.7);const V=city.ven.bar,il=N('bar',V.bar[0],V.bar[1]);
  sahne([{s:'Tarık: Çakıl için diyecek laf yok. Şu taburede oturur, hesabı hep yarına yazdırırdı.',a:N('bar',.9,-.3,1.65),b:N('bar',1.2,-.5,1.62),k:V3(t.x,1.42,t.z)},{s:'Tarık: Ben kimseyi satmam. Ama dün gece Cengo hesabını kapattı. Nakit.'},{s:'Tarık: Karaçam\'a üç bin borcu vardı, şimdi yok. Anladın sen.'},
   {s:'İlayda: Az önce fırladı çıktı, bardağını bile bitirmedi. Arabası arka sokakta.',a:N('bar',4.0,-1.05,1.60),b:N('bar',3.85,-1.2,1.58),k:V3(il.x,1.42,il.z)},{s:'İlayda: Yetişirsin. ...Kendine dikkat et, tamam mı?'}],{son:()=>{ECS.ila.duz=0},kapa:()=>{ECS.ila.duz=0}});ECS.ila.duz=1},
 kostebek5(){const c=cgYer||{x:P.x+1,z:P.z,yaw:0},y0=groundY(c.x,c.z),p=V3(c.x,y0,c.z),a=c.yaw;const o={x:c.x+Math.sin(a)*1.5,z:c.z+Math.cos(a)*1.5};if(!P.inCar)dur(o,a+PI,.8);
  const C1=cek(p,a+.75,2.4,1.55),C2=cek(p,a+.55,2.0,1.45),C3=cek(p,a-.5,1.7,1.5);sahne([{s:'Cengo: Vurma abi! Vurma ne olur!',a:C1,b:C2,k:V3(c.x,y0+1.3,c.z)},{s:'Cengo: Üç bin liraydı borcum. Her gün kapıma geliyorlardı abi, anamın kapısına.'},{s:'Cengo: Arka kapıyı söyledim sadece. Çakıl orada olacak bilmiyordum, yemin ederim bilmiyordum!',a:C3,b:C3,k:V3(c.x,y0+1.45,c.z)},{s:'Cengo: Çocuk bana abi derdi lan... Ne dersen o. Git de, gideyim.',a:C2,b:C1,k:V3(c.x,y0+1.35,c.z)}],
   {secim:SV.cengo?null:[['Affet: "Çakıl\'ın anasına sen bakacaksın."',()=>cengoSec(1)],['Kov: "Bir daha bu mahallede görünme."',()=>cengoSec(2)]],kapa:()=>{if(!SV.cengo)cengoSec(1)},isik:isikV(cek(p,a+1.1,3.4,1.9),V3(c.x,y0+1.2,c.z),26),kisi:{cengo:{x:c.x,z:c.z,yaw:c.yaw}}})},
 kacirma3(){const e=EV.ila,ax=Math.atan2(e.kapi.x-e.x,e.kapi.z-e.z),i={x:e.kapi.x+Math.sin(ax)*.7,z:e.kapi.z+Math.cos(ax)*.7},o={x:e.kapi.x+Math.sin(ax)*2.1,z:e.kapi.z+Math.cos(ax)*2.1},y0=groundY(i.x,i.z);if(P.inCar)exitCar(true);if(!P.inCar)dur(o,ax+PI,.8);const b=EC.k==='ila'&&EC.m;if(EC.m){EC.m=b?1:0;EC.sb=null}ECS.ila.gizle=1;
  const p=V3((i.x+o.x)/2,y0,(i.z+o.z)/2),C1=cek(p,ax+1.45,2.9,1.55),C2=cek(p,ax+1.2,2.3,1.5),C3=cek(V3(i.x,y0,i.z),ax+.5,1.55,1.55);const son=()=>{ECS.ila.gizle=0;if(b){EC.m=0;EC.sb=null}SV.ecet=Math.max(1,SV.ecet);SV.ece=Math.min(10,(SV.ece||0)+2);saveGame()};
  sahne([{s:'İlayda: Titremiyorum. Soğuktan bu.',a:C1,b:C2,k:V3(p.x,y0+1.25,p.z)},{s:'İlayda: Abim boksördü demiştim ya. Birine kafa attım. Burnu kırıldı galiba.'},{s:'İlayda: Geleceğini biliyordum. Yani... umuyordum.',a:C3,b:C3,k:V3(i.x,y0+1.48,i.z)},{s:'İlayda: Bitir şu işi. Ama geri gel. Limonata borcun var bana.'}],{kisi:{ila:{x:i.x,z:i.z,yaw:ax}},son,kapa:son,isik:isikV(cek(p,ax+.9,3.6,1.9),V3(i.x,y0+1.2,i.z),15)})},
 final(){const z=9.4,L=[['kadir',-.7],['ila',.55],['cemal',1.75],['tarik',-1.95],['rifat',3.0],['buse',-3.1]];if(affetti())L.push(['cengo',4.2]);const K={};for(const[k,x]of L){const p=N('us',x,z+Math.abs(x)*.10);K[k]={x:p.x,z:p.z,yaw:Y('us',-x*.10,1)}}const o=N('us',-1.9,z+2.0);if(P.inCar)exitCar(true);dur(o,Math.atan2(K.kadir.x-o.x,K.kadir.z-o.z),-.9);ECS.ila.gizle=1;
  const y0=groundY(o.x,o.z),y=q=>(q.y+=y0,q),kk=K.kadir,ii=K.ila,cc=K.cemal;const D=(q,h=1.5)=>V3(q.x,y0+h,q.z);let hv=0;const fis=()=>{if(!hv)return;hvai();setTimeout(fis,500+R()*600)};
  const son=()=>{hv=0;ECS.ila.gizle=0;jenerik(0)};
  sahne([{s:'Kadir: Bitti mi?',a:y(N('us',1.0,z+3.0,1.7)),b:y(N('us',.5,z+2.5,1.62)),k:D(kk,1.45)},{s:'Kadir: Kazandık diyorlar. Ben saydım kardeşim, bir kişi eksiğiz.'},
   {s:'Usta Cemal: Dükkânım geri geldi. Senin arabanın tamiri ömür boyu benden. Yağını sen alırsın ama.',a:y(N('us',.9,z+1.9,1.6)),b:y(N('us',1.1,z+1.8,1.58)),k:D(cc)},
   {s:'Rıfat Amca: Kırk yıldır bu yollardayım. İlk defa akşam ezanından sonra kapılar açık.',a:y(N('us',2.2,z+2.2,1.55)),b:y(N('us',2.5,z+2.0,1.55)),k:D(K.rifat,1.4)},
   ...(affetti()?[{s:'Cengo: Çakıl\'ın anası bugün bana "içeri gel" dedi abi. İlk defa.',a:y(N('us',3.4,z+2.4,1.6)),b:y(N('us',3.7,z+2.2,1.6)),k:D(K.cengo)}]:[]),
   {s:'İlayda: Geri geldin. Söz verdiğin gibi.',a:y(N('us',.1,z+1.7,1.6)),b:y(N('us',.3,z+1.5,1.58)),k:D(ii,1.45),f:()=>{hv=1;fis()}},{s:'Kadir: Bundan sonra bu sokakta kimse kimseden haraç almaz. Biz de almayız.',a:y(N('us',.8,z+2.3,1.6)),b:y(N('us',.3,z+1.9,1.6)),k:D(kk)},
   {s:'Kadir: Çayları koyun. Bir bardak da Çakıl\'a.',a:y(N('us',2.6,z+5.5,1.7)),b:y(N('us',2.8,z+6.6,2.8)),k:D({x:(kk.x+ii.x)/2,z:(kk.z+ii.z)/2},1.3),k2:D({x:(kk.x+ii.x)/2,z:(kk.z+ii.z)/2},3.6)},{s:' ',d:9,a:y(N('us',6.2,z+4.6,2.2)),b:y(N('us',7.4,z+5.4,1.9)),k:y(N('us',.2,6,3.0)),k2:y(N('us',-3,-6,11.5)),f:()=>jenerik(1)}],{kisi:K,son,kapa:son,isik:isikV(y(N('us',1.2,z+8,1.8)),D(ii,1.2),42)})}};
export function sahneBasla(k){if(!g.on)return;if(sahneVar())sahneSon(1);if(S[k])try{S[k]()}catch(e){console.error(e);zorla=null}}
export function sahneKes(){if(sahneVar()&&g.ui.open==='sahne')sahneSon(1)}
// ---- havai fişek ve jenerik
function hvai(){const V=city.ven.us,p=V.W((R()-.5)*30-2,-14+(R()-.5)*12),h=17+R()*9,c=sec([[7,1.6,.5],[1,4.5,7],[6,5,1.2],[1.2,6,2],[6,1.2,5]]);for(let i=0;i<60;i++){const a=R()*6.283,u=Math.acos(2*R()-1),v=8+R()*3;g.fx.p(p.x,h,p.z,Math.sin(u)*Math.cos(a)*v,Math.cos(u)*v,Math.sin(u)*Math.sin(a)*v,1.15,.35,c[0],c[1],c[2],1,1.3+R()*.8,2,2.4,1.0)}play('boom',{g:.22,r:1.7})}
function jenerik(ac){const e=document.getElementById('jen');if(!e)return;e.hidden=!ac;if(!ac)return;e.innerHTML='';e.append(el('small','','SON'),el('b','','Mekân: Çekmeköy'),el('span','','İndirilen Karaçam adamı: '+SV.kills+'  ·  Kasa: '+SV.money.toLocaleString('tr-TR')+' ₺'),el('span','','Çakıl\'ın anısına'))}
// ---- görev bitince gelen telefonlar (yalnız ilk bitirişte)
const B={
 basildi:()=>ara('Çakıl',['Abi ben Çakıl. Kadir abi ameliyattan çıktı, doktora bağırıyor. İyi yani.','Okulun köşesinde çocuklara mal satıyorlar. Ben de geliyorum, itiraz etme.']),
 kose:()=>ara('Kadir',['Zehri mazgala dökmüşsünüz. Okulun müdürü aradı, ağlıyordu adam.','Sıra kıraathanede. Babamın masası hâlâ orada duruyor.']),
 kahve:()=>ara('Çakıl',['Abi kahvenin anahtarı bende! İlk çayı ben demledim. Katran gibi oldu ama içtiler.']),
 emanet:()=>ara('Karaçam Baba',['Çantam sendeymiş delikanlı.','Bana burada Baba derler. Kadir\'in omzu ilk uyarıydı.','Çantayı bırak, mahallemden çık. Bunu bir daha söylemem.','...Susuyorsun. İyi. Susmayı bilen uzun yaşar.'],{f:()=>g.ui.note('Kadir hastaneden çıktı, mekânda seni bekliyor')}),
 sanayi:()=>{ara('Usta Cemal',['O dükkân yirmi yıl benimdi evlat. Bir gecede elimden aldılar.','Sağ ol. Ama Baba bunu yanına bırakmaz, gözünü aç.']);ara('Çakıl',['Abi annem bu akşam sarma yapıyor, hepinizi çağırdı. Kadir abi de çıktı hastaneden.','Önce şu geceyi bir atlatalım da.'],{b:3})},
 savunma:()=>ara('Kadir',['Anasına ben söyledim. Sarma tenceresi ocaktaydı daha.','Arka kapıdan girdiler kardeşim. O kapıyı kaç kişi biliyor?','Biri bizi sattı. Barda Tarık her şeyi duyar, git bir sor.'],{b:7}),
 kostebek:()=>affetti()?ara('Cengo',['Çakıl\'ın anasına gittim abi. Kapıyı açtı, yüzüme bakmadı. Yarın yine gideceğim.','Karaçam\'ın zehri depoda, hepsi. Said Nursi Caddesi\'nde.']):ara('Kadir',['Gitti demek. On yıl aynı masada oturduk biz onunla.','Zehrin hepsi depodaymış. Yakalım gitsin.']),
 depo:()=>ara('Karaçam Baba',['Yirmi yıllık malımı yaktın.','Çocuk için üzüldüm. Ben senden bir şey almış sayılmam daha.','Almayı bilirim delikanlı. Bunu unutma.']),
 konvoy:()=>{EC.m=0;EC.sb=null;ara('Buse',['Ben Buse, İlayda\'nın arkadaşı! Kız dün gece eve gitmemiş.','Dövmeci dükkânının kapısı açık, telefonu yerde. Bir şey oldu ona!'],{f:()=>ara('Karaçam Baba',['Siyah giyen bir kız var burada. Limonata istiyor.','Yaktığın depoda oturuyoruz. Gel, konuşalım.'],{b:3,f:()=>g.ui.note('İlayda kaçırıldı. Panodan görevi başlat','bad')})})},
 kacirma:()=>ara('Kadir',['Kız evinde ya, gerisi boş. Bu artık para işi değil kardeşim.','Kulüpte haraç defteri var. Kim ne ödemiş hepsi yazıyor. Onu al.'],{b:5}),
 kulup:()=>ara('Kadir',['Defter bende. İki yüz esnaf, yirmi yıl. Çakıl\'ın babasının adı da var içinde.','Holding\'e böyle girilmez. Önce elektriğini kes. İki trafo var, aynı anda düşecek.']),
 trafo:()=>{ara('Karaçam Baba',['Işıklarımı söndürmüşsün. Karanlıktan korkacak yaşı geçtim ben.','Gel. Ofisteyim.']);if(affetti())ara('Cengo',['Abi benim, Cengo. Holding\'in arka kapısı bu gece kilitsiz, ben açtım.','İçerideki adamların yarısını da kandırıp yolladım. Borcum borç.'],{b:3});else ara('Kadir',['Kapıda adam çok olacak. Yeleğini giy, çocukları da çağır.'],{b:3})},
 holding:()=>ara('Kadir',['Defteri yaktık. Çakıl\'ın babası ateşin başında durdu, hiç konuşmadı.','Yalnız bir şey duydum. Baba\'nın kardeşi Rıza gelmiş, şantiyede adam topluyormuş. Hepsine çelik yelek almış.','Karşısında bir kule var. Oraya bir emanet bıraktım, panoya bak.'],{b:12}),
 sonhesap:()=>ara('Kadir',['Tapuları sahiplerine dağıttım. Fatma teyze kâğıdı öptü, sonra beni öptü.','Rıza da gitti. Karaçam diye biri kalmadı artık bu mahallede.','AWP sende kalsın. Ama as duvara kardeşim, as da dursun orada.'],{b:9})};
export function hikSon(ad){const i=MIS.findIndex(m=>m.n===ad);if(i<0||i<SV.hk)return;SV.hk=i+1;saveGame();setTimeout(()=>{if(g.on&&!g.M)B[MIS[i].id]&&B[MIS[i].id]()},4200)}
// görev başında, sesi olmayan görevler için kısa telefon
const G0={sonhesap:['Şantiyenin karşısında demir kule var, üstüne tüfek bıraktım. Önce uzaktan seyrelt.','Dürbün parlarsa eğil, onların da nişancısı var. Yelekliye gövdeden sıkma, sekiyor.'],kacirma:['Yanık depo karanlık. Gürültü yapma, adamlar İlayda\'nın yanında.'],trafo:['Trafolar iki ayrı sokakta. Biri düşünce ötekine koş, yedek devreye girmesin.']};
export function hikBas(id){sus();if(G0[id])ara('Kadir',G0[id],{b:3.5})}
// ---- mahalleli tanır
const MAHL=[['Kadir abi nasıl? Geçmiş olsun.','Sen o mekânın sahibi değil misin?'],['Okulun köşesinde o herifler yok artık. Çocuğu gönül rahatlığıyla yolluyorum.','Dikkat et kardeşim, adını soruyorlar.'],['Çakıl\'ı duydum... Başınız sağ olsun.','Bizim dükkândan bu ay para istemediler. Sizin sayenizde.'],['Helal olsun! Ne yersen bizden.','Çocuklar sokakta top oynuyor, duydun mu?','Allah razı olsun sizden.']];let mz=20;
function mahalle(dt){mz-=dt;if(mz>0||g.M||P.inCar||P.dead||g.stars||g.ui.open||g.prog<1||AK||Q.length||insideVen(P.x,P.z))return;mz=1;for(const p of T.peds.values())if(!p.dead&&!p.lk&&p.st<2&&Math.hypot(p.x-P.x,p.z-P.z)<4.2){mz=70+R()*50;const k=g.prog>=MIS.length?3:g.prog>8?2:g.prog>2?1:0;g.ui.note('Mahalleli: '+sec(MAHL[k]));return}}
// mahalle saygısı: iş bitirince ve para dağıtınca artar; yüksekse mahalle seni polisten saklar
export const saygi=n=>{const e=SV.say|0;SV.say=Math.max(0,Math.min(100,e+n));if(e<30&&SV.say>=30)setTimeout(()=>g.ui.note('Mahalle artık seni tanıyor. Bu sokaklarda polis izini çabuk kaybeder'),2500);saveGame()};
const bizde=()=>{const u=city.ven.us;return allP().every(p=>Math.hypot(p.x-u.x,p.z-u.z)<280)};
let mk=-99;export const mahSakla=()=>{if((SV.say|0)<30||!bizde())return 1;if(g.kac&&g.time-mk>60){mk=g.time;g.ui.note('Mahalle seni saklıyor. "Görmedik memur bey."')}return 1.3+(SV.say|0)/70};
// ıslık: gözcü çocuklar
export function islik(){const C=ctx&&ctx();if(!C)return;let t=C.currentTime+.1;for(const[a,b,d]of[[1900,2700,.16],[2700,1700,.30],[1900,2900,.42]]){const o=C.createOscillator(),v=C.createGain();o.type='sine';o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.10,t+.03);v.gain.setValueAtTime(.10,t+d-.05);v.gain.linearRampToValueAtTime(0,t+d);o.connect(v);v.connect(busOf('sfx'));o.start(t);o.stop(t+d+.02);t+=d+.07}g.ui.note('Çocuklar ıslık çaldı: Karaçam geliyor!','bad')}
let gz=0;function gozcu(dt){gz-=dt;if(gz>0||(SV.say|0)<20||!g.stars||g.kac===0||P.inCar&&Math.abs(P.car?P.car.v:0)>12||!bizde())return;for(const c of T.cars.values())if(c.pol&&!c.out){const d=Math.hypot(c.x-P.x,c.z-P.z);if(d<95&&d>38){gz=45;const a=Math.atan2(c.x-P.x,c.z-P.z)-P.yaw,k=Math.atan2(Math.sin(a),Math.cos(a));g.ui.note('Balkondan biri: Polis '+(Math.abs(k)<.8?'önünden':Math.abs(k)>2.3?'arkandan':k>0?'solundan':'sağından')+' geliyor!','bad');return}}}
// bölüm kartı
export function bolumKart(m){const e=document.getElementById('bkart');if(!e)return;e.innerHTML='';e.append(el('small','',m.bno+'. BÖLÜM'),el('b','',m.bol),el('span','',m.byer||''));e.hidden=false;e.classList.remove('on');void e.offsetWidth;e.classList.add('on');clearTimeout(e.zt);e.zt=setTimeout(()=>{e.hidden=true},3900)}
// ---- Kadir ve Çakıl'la konuşma
const KL=()=>{const p=g.prog,m=MIS[p];if(p>=MIS.length)return sec(['Bak şu sokağa. Çocuklar gece top oynuyor.','Kalan köşeleri de alalım, sonra bir hafta uyurum.','Baba\'nın koltuğunu Cemal sobada yakmış. Çay demlemiş üstünde.']);return({savunma:'Omuz sızlıyor ama buradayım. Bu gece gelecekler. Çakıl arka kapıda duracak.',kostebek:'Biri bizi sattı kardeşim. Çakıl\'ın kanı var elinde. Tarık bir şey biliyordur.',depo:'Okulun köşesine giden zehir o depodan çıkıyor. Yak, kül olsun.',konvoy:'Onlara silah geliyormuş. Yolda alalım, bir daha kimse vurulmasın.',kacirma:'Kızı oradan çıkar kardeşim. Bir can daha vermem ben.',kulup:'Kulüpteki kasada haraç defteri var. Para kalsın, defteri al.',trafo:'İki trafo, aynı anda. Tek başınaysan koşacaksın.',holding:'Son iş. Bitsin artık. Dönünce çayı ben koyacağım.',sonhesap:'Baba\'nın kardeşi Rıza şantiyede adam yığmış, yelek giydirmiş hepsine. Kuleden başla kardeşim, uzaktan seyrelt. Sonra gir içeri.',sanayi:'Cemal\'in dükkânını geri verelim adama. Yirmi yılını oraya gömmüş.'})[m.id]||'Pano orada kardeşim. Sıradaki iş: '+m.n+'.'};
const CL=['Abi ben korkmuyorum da dizim korkuyor.','Motoru bana sürdürsene. Tamam ya, bakayım sadece.','Kadir abi bana silah verme demiş. Sen görmedin, ben söylemedim.','Annem "o mekânda ne işin var" diyor. Çay içiyoruz diyorum.','Bir gün burası benim olacak abi. Şaka şaka. Yarısı.','Ben manavda büyüdüm, karpuzu sesinden anlarım. Adamı da.','Cengo bana iş teklif etti. Tavuksuz tavuk çiftliği. Düşüneceğim dedim, ayıp olmasın.'],CB=['Soldan ben, sağdan sen. Sol hangisiydi?','Abi bunlar çok kalabalık. İyi ki geldim.','Eğil abi, eğil!','Bunu anneme anlatma, olur mu?','Arkandayım abi. Hep arkandayım.','Abi mermim bitti! ...Yok varmış, tamam.'];
let kl=0;const cl={k:0};const sirayla=(L,o)=>L[o.k++%L.length];
export const hikKisi=k=>{if(k!=='kadir'&&k!=='cakil')return null;const a=A[k];return{ad:KISI[k].ad,alt:k==='kadir'?'On yıllık dostun':'Manavın oğlu, 22 yaşında',p:a&&a.o?{x:a.o.x,y:1.5,z:a.o.z}:null}};
export function hikSoz(k,n){if(n==='bay')return null;if(k==='cakil')return{t:sirayla(CL,cl),s:[['Başka?','ilk'],['Hadi işimize bakalım','bay']]};
  const M=[['Sırada ne var?','ilk'],['Mahalleye para dağıt, 5.000 ₺','ver'],['Mahalle ne diyor bize?','say'],...(g.prog>no('savunma')?[['Çakıl\'ı özledim','cak']]:[]),['Eyvallah','bay']];
  if(n==='ver'){if(SV.money<5000)return{t:'Sende de yokmuş kardeşim. Önce bir iş bitirelim.',s:M};if((SV.say|0)>=100)return{t:'Mahallede borcu olan kalmadı. Kendine harca biraz.',s:M};return{t:sec(['Bakkaldaki veresiye defterini kapattım. Adını söylemedim, bildiler.','Fatma teyzenin elektriğini açtırdım. Dua etti sana.','Üç çocuğun okul parası çıktı. Gerisi boş kardeşim.','Çakıl\'ın anasına da ayırdım biraz.'].slice(0,g.prog>no('savunma')?4:3)),s:M,f:()=>{SV.money-=5000;play('cash',{g:.5});saygi(8);g.ui.note('Mahallenin saygısı: '+SV.say+' / 100')}}}
  if(n==='say'){const y=SV.say|0;return{t:y<15?'Daha çekiniyorlar. Perdeyi aralayıp bakıyorlar sadece.':y<30?'Selam vermeye başladılar. Az kaldı, güvenecekler.':y<70?'Kapılarını açıyorlar artık. Polis sorsa kimse seni görmedi.':'Bu mahallede sırtın yere gelmez. Çocuklar damlarda nöbet tutuyor.',s:M}}
  if(n==='cak')return{t:['Her sabah çayı iki bardak koyuyorum hâlâ. Alışamadım.','Anası akşamları kapıyı açık bırakıyormuş. Bir şey diyemedim.','O olsa şimdi bir laf sokar, hepimizi güldürürdü.'][kl++%3],s:M};
  return{t:KL(),s:M}}
export function hikYakin(E,pr){for(const k of['cakil','kadir']){const a=A[k];if(!a||!a.on||a.o.yat||g.M&&(k==='cakil'||kimlik()==='basildi')||Math.hypot(a.o.x-P.x,a.o.z-P.z)>1.9)continue;g.ui.tip=E+': '+KISI[k].ad+(k==='kadir'?'\'le':'\'la')+' konuş';if(pr){sus();g.ui.barAc(k)}return true}return false}
// görevde yanındaki Çakıl laf atar
let cb=14,ck=0;function yoldasLaf(dt){let y=0;for(const n of g.npcs.values())if(n.type==='cakil'&&Math.hypot(n.x-P.x,n.z-P.z)<24)y=1;if(!y){cb=Math.max(cb,8);return}if(AK||Q.length||g.ui.open)return;cb-=dt;if(cb<0){cb=24+R()*16;ara('Çakıl',[CB[ck++%CB.length]],{tel:0,b:0})}}
// ---- her kare
let ic=0,baba=0;
export function stepHikaye(dt){const id=kimlik(),s=g.M?g.M.s:-1;telefonAdim(dt);mahalle(dt);gozcu(dt);yoldasLaf(dt);if(id==='kostebek')kz=g.time;
  if(id==='kostebek'&&s>=3&&!cgYer){const c=courier();if(c)cgYer={x:c.x+Math.cos(c.yaw)*1.75,z:c.z-Math.sin(c.yaw)*1.75,yaw:c.yaw+PI/2}}else if(id!=='kostebek')cgYer=null;
  if(kayip()&&EC.m&&EC.k==='ila'){EC.m=0;EC.sb=null}
  // Baba'nın son sözü
  let bs=0;for(const n of g.npcs.values())if(n.type==='boss'){bs=1;if(n.dead&&!baba){baba=1;if(Math.hypot(n.x-P.x,n.z-P.z)<40)ara('Karaçam Baba',['Bu sokaklar... kimsenin olmadı delikanlı.','Bir gün senin kapına da... biri gelir.'],{tel:0,b:.6})}}if(!bs)baba=0;
  const w=istenen(),c=g.gfx.cam.position;for(const k in KISI){const o=w[k];let a=A[k];const d=o?Math.hypot(o.x-c.x,o.z-c.z):99;if(!o||d>70){if(a){a.on=0;a.A.group.visible=false}continue}if(!a){const K=KISI[k],q=new Actor(K.m);if(K.t)q.tint(...K.t);g.gfx.scene.add(q.group);a=A[k]={A:q}}a.on=1;a.o=o;const G=a.A.group,y0=insideVen(o.x,o.z)?0:groundY(o.x,o.z);G.visible=true;a.A.setLod(d<12?0:1);
    if(o.yat){a.A.update(dt,{});yerlestir(a.A,{x:o.x,z:o.z,y:.14,yaw:o.yaw,p:1},y0,g.time)}else{G.rotation.set(0,o.yaw,0);G.position.set(o.x,y0,o.z);const kon=konusan()===k||AK&&!AK.tel&&AK.kim===KISI[k].ad||g.ui.kis===k;const u=Math.hypot(P.x-o.x,P.z-o.z),b=Math.atan2(Math.sin(Math.atan2(P.x-o.x,P.z-o.z)-o.yaw),Math.cos(Math.atan2(P.x-o.x,P.z-o.z)-o.yaw));a.b=(a.b||0)+((u<5&&u>.3?Math.max(-.8,Math.min(.8,b)):0)-(a.b||0))*Math.min(1,dt*4);a.A.update(dt,{sit:o.sit,crouch:o.cr,look:a.b,anlat:kon?1:0})}}
  // sandalye, trafolar
  const h=w.ila&&w.ila.bag;if(h&&!SN)SN=mesh([...sandalye(),box(.50,.06,.34,0,.98,-.02,'#b59a63'),box(.50,.06,.34,0,1.10,-.02,'#b59a63')]);if(SN){SN.visible=!!h;if(h){SN.position.set(w.ila.x,0,w.ila.z);SN.rotation.y=w.ila.yaw}}
  const t=id==='trafo';if(t&&!TR){TR=TRF().map(p=>{const m=mesh(trafo());m.position.set(p.x,groundY(p.x,p.z),p.z);{const q=nearRoad(p.x,p.z,0);m.rotation.y=Math.atan2(q.x-p.x,q.z-p.z)}m.seg=city.solid.box(p.x,p.z,1.5,.9,m.rotation.y,-.1,2);return m})}if(TR)TR.forEach((m,i)=>{if(m.visible!==t||m.ilk===undefined){m.ilk=1;for(const q of m.seg)city.solid.s[q].on=t}m.visible=t;if(t&&g.M.s>0&&R()<dt*3){g.fx.p(m.position.x,1.6,m.position.z,(R()-.5)*3,2+R()*2,(R()-.5)*3,.10,.04,3,5,8,.95,.4,1,6,1)}})}
export function hikSil(){sus();zorla=null;jenerik(0);const e=document.getElementById('bkart');if(e)e.hidden=true}
