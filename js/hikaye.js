// Hikâye: ara sahneler, telefonlar, hikâye kişileri, seçim, final. Görev akışı missions.js'te durur.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {g,P,SV,saveGame,ev,setCam,allP,insideVen,exitCar} from './game.js';
import {city,groundY,nearRoad} from './city.js';
import {Actor} from './chars.js';
import {play} from './audio.js';
import {net} from './net.js';
import {EC,sevgi} from './ece.js';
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
const KISI={kadir:{ad:'Kadir',m:'ceket',t:['#26384f','#20242b']},cemal:{ad:'Usta Cemal',m:'lavuk',t:['#1d3f6e','#1b2430']},ila:{ad:'İlayda',m:'gotik'},cengo:{ad:'Cengo',m:'lavuk',t:['#3a3550','#23262b']},rifat:{ad:'Rıfat Amca',m:'kasket'},tarik:{ad:'Tarık',m:'takimli',t:['#1a1a1d','#1a1a1d']},buse:{ad:'Buse',m:'sari',t:['#7d2348',null]}};
const A={};let zorla=null,cgYer=null;
function sandalye(){const w='#6a4a2c',L=[box(.44,.04,.42,0,.45,0,w),box(.44,.44,.03,0,.74,-.20,w)];for(const i of[-1,1])for(const j of[-1,1])L.push(box(.04,.45,.04,i*.19,.225,j*.18,'#3f2b19'));return L}
let SN=null,TR=null,mt=null;const mesh=L=>{mt=mt||new THREE.MeshStandardMaterial({vertexColors:true,roughness:.75});const m=new THREE.Mesh(mergeGeometries(L.map(q=>{for(const k in q.attributes)if(!['position','normal','color'].includes(k))q.deleteAttribute(k);return q})),mt);m.castShadow=m.receiveShadow=true;m.visible=false;g.gfx.scene.add(m);return m};
const trafo=()=>[box(1.5,1.9,.9,0,1.05,0,'#7c8a80'),box(1.6,.10,1.0,0,2.02,0,'#5e6a62'),box(1.7,.12,1.1,0,.06,0,'#8d8a84'),box(.66,1.5,.03,-.36,1.02,.46,'#6b786f'),box(.66,1.5,.03,.36,1.02,.46,'#6b786f'),box(.05,.20,.05,-.07,1.0,.50,'#22262a'),box(.30,.30,.02,.36,1.35,.485,'#e8c51c'),box(.05,.16,.02,.36,1.38,.50,'#15171a',0,0,.5),box(.05,.14,.02,.37,1.28,.50,'#15171a',0,0,.5),rod(.05,1.1,-.45,2.55,0,'y','#3a3f42'),rod(.05,1.1,0,2.55,0,'y','#3a3f42'),rod(.05,1.1,.45,2.55,0,'y','#3a3f42')];
let tf=null;export const TRF=()=>{if(tf)return tf;const o=city.ven.ofis,L=[];for(const r of[42,50,36,58])for(let a=0;a<24;a++){const q=nearRoad(o.x+Math.sin(a*.2618)*r,o.z+Math.cos(a*.2618)*r,0);if(!q.r)continue;for(const s of[1,-1]){const w=(q.r.w/2+1.35)*s,p={x:q.x+q.dz*w,z:q.z-q.dx*w};let ok=!insideVen(p.x,p.z,-2);for(let e=0;e<8&&ok;e++)if(city.solid.icinde(p.x+Math.sin(e*.785)*1.1,p.z+Math.cos(e*.785)*1.1,.3,1.6))ok=false;const t={...p};city.solid.push(t,1.0,.3,1.6);if(ok&&Math.hypot(t.x-p.x,t.z-p.z)<.05)L.push(V3(p.x,0,p.z))}}
  let b=[L[0],L[1]||L[0]],bd=0;for(const p of L)for(const q of L){const d=Math.hypot(p.x-q.x,p.z-q.z);if(d<96&&d>bd){bd=d;b=[p,q]}}return tf=b};
function istenen(){if(zorla)return zorla;const o={},id=kimlik(),s=g.M?g.M.s:-1;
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
// ---- ara sahne: {s: söz, a: kamera başı, b: kamera sonu, k: bakılan, f: o an olan iş}
function sahne(L,o={}){sus();const sur=L.map(q=>q.d||Math.max(2.4,1.0+q.s.length*.060)),kp=[];L.forEach((q,i)=>{const e=kp[i-1];kp.push(q.a?{a:q.a,b:q.b||q.a,k:q.k,k2:q.k2||q.k}:e)});P.god=Math.max(P.god||0,sur.reduce((a,b)=>a+b,0)+2);if(o.kisi)zorla=o.kisi;P.poz='dur';g.isik=o.isik||null;
  sahneOz({sat:L.map(q=>q.s),sur,is:L.map(q=>q.f),kam:(dt,S)=>{P.poz='dur';let i=Math.max(0,S.i),t=S.t;for(let j=0;j<i;j++)t-=sur[j];let bas=i;while(bas>0&&kp[bas]===kp[bas-1]){bas--;t+=sur[bas]}let top=0;for(let j=bas;j<L.length&&kp[j]===kp[bas];j++)top+=sur[j];const u=Math.min(1,t/top),e=u*u*(3-2*u),c=kp[i];setCam(c.a.clone().lerp(c.b,e),c.k.clone().lerp(c.k2,e))},secim:o.secim,son:()=>{zorla=null;g.isik=null;P.god=Math.max(P.god||0,1.2);o.son&&o.son()},kapa:()=>{zorla=null;g.isik=null;o.kapa&&o.kapa()}})}
const konusan=()=>{const e=document.getElementById('shs');const t=e?e.textContent:'';for(const k in KISI)if(t.startsWith(KISI[k].ad+':'))return k;return null};
export const sahneBitti=()=>!sahneVar();
// ---- seçim: Cengo
function cengoSec(k,uzak){if(SV.cengo&&uzak)return;SV.cengo=k;saveGame();if(!uzak)ev('hsec',k);if(k===2){SV.money+=1500;play('cash',{g:.6});g.ui.note('Cengo mahalleyi terk etti. Bıraktığı para: +1.500 ₺')}else g.ui.note('Cengo\'yu affettin. Bunu unutmayacak')}
let kz=-99;export const cengoVarsay=()=>{if(!SV.cengo)cengoSec(1)};
export function hikEv(t,a){if(t==='hsec'&&(a===1||a===2)&&(kimlik()==='kostebek'||g.time-kz<25)&&SV.cengo!==a){SV.cengo=a;saveGame();if(a===2)SV.money+=1500;if(sahneVar())sahneSon(1);g.ui.note(a===1?'Arkadaşın Cengo\'yu affetti':'Arkadaşın Cengo\'yu kovdu: +1.500 ₺')}}
// gece dışarıda yüzleri gösteren ışık
const isikV=(c,k,i=95)=>g.gfx.gece>.3?{x:c.x,y:c.y+1.0,z:c.z,tx:k.x,ty:k.y-.2,tz:k.z,i}:null;
// ---- sahneler
const S={
 basildi0(){const k=N('us',1.7,1.6),o=N('us',.1,1.6);dur(o,Y('us',1,0),-.7);const iki=[N('us',.9,4.6,1.55),N('us',.9,4.0,1.5),N('us',.95,1.6,1.30)],yk=[N('us',-.35,2.35,1.62),N('us',-.10,2.25,1.60),V3(k.x,1.52,k.z)];
  sahne([{s:'Kadir: On yıl oldu be kardeşim. Bu kapıyı beraber açtık, beraber kapattık.',a:iki[0],b:iki[1],k:iki[2]},{s:'Kadir: Dün Karaçam\'ın adamları yine geldi. Her ay haraç istiyorlar, şimdi iki katını.',a:yk[0],b:yk[1],k:yk[2]},{s:'Kadir: Hayır dedim. İlk defa hayır dedim.'},
   {s:'Kadir: ...Dışarıda araba mı durdu?',a:N('us',.6,-1.6,1.5),b:N('us',.5,-.6,1.45),k:N('us',.3,7,1.2),f:()=>{play('skid',{g:.5,p:N('us',0,10,.5)});setTimeout(()=>play('door',{g:.6,p:N('us',0,9,1)}),900)}},
   {s:'Karaçam\'ın adamı: Kadir! Baba\'nın selamı var!',d:2.6,f:()=>{let i=0;const f=()=>{if(i++>8)return;play('p1',{g:.7,p:N('us',0,8,1)});if(i%3===0)play('cam',{g:.6});P.shk=Math.min(1.2,(P.shk||0)+.5);setTimeout(f,110+R()*90)};setTimeout(f,900)}}])},
 basildi3(){const k=N('us',.4,2.2),o=N('us',.2,1.0);dur(o,Y('us',.1,1),-.8);sahne([{s:'Kadir: Omzumdan yedim. Ölmem, korkma. Ambulans yolda.',a:N('us',2.3,1.2,1.35),b:N('us',1.9,1.5,1.05),k:V3(k.x,.35,k.z)},{s:'Kadir: On yıl sustuk kardeşim. Bak, susunca ne oluyor.'},{s:'Kadir: Köşemizi, kıraathaneyi, sanayiyi aldılar. Usta Cemal\'in dükkânını bile.',a:N('us',-.9,3.6,1.5),b:N('us',-.7,3.3,1.25),k:V3(k.x,.45,k.z)},{s:'Kadir: Hepsini geri alacağız. Ben hastaneden telefonla yanındayım, sen sokakta ol.'}],{kisi:{kadir:yK(1)}})},
 kostebek1(){const t=N('bar',4.42,-1.5),o=N('bar',1.7,-1.5);dur(o,Y('bar',1,0),.7);const V=city.ven.bar,il=N('bar',V.bar[0],V.bar[1]);
  sahne([{s:'Tarık: Seni bekliyordum. Kadir\'e ne yaptılarsa duydum, çok üzüldüm.',a:N('bar',.9,-.3,1.65),b:N('bar',1.2,-.5,1.62),k:V3(t.x,1.42,t.z)},{s:'Tarık: Bak, ben kimseyi satmam. Ama dün gece Cengo hesabını kapattı. Nakit.'},{s:'Tarık: Karaçam\'a üç bin borcu vardı. Şimdi yok. Anladın sen.'},
   {s:'İlayda: Az önce fırladı çıktı, bardağını bile bitirmedi. Arabası arka sokakta.',a:N('bar',4.0,-1.05,1.60),b:N('bar',3.85,-1.2,1.58),k:V3(il.x,1.42,il.z)},{s:'İlayda: Yetişirsin. ...Kendine dikkat et, tamam mı?'}],{son:()=>{EC.duz=0},kapa:()=>{EC.duz=0}});EC.duz=1},
 kostebek5(){const c=cgYer||{x:P.x+1,z:P.z,yaw:0},y0=groundY(c.x,c.z),p=V3(c.x,y0,c.z),a=c.yaw;const o={x:c.x+Math.sin(a)*1.5,z:c.z+Math.cos(a)*1.5};if(!P.inCar)dur(o,a+PI,.8);
  const C1=cek(p,a+.75,2.4,1.55),C2=cek(p,a+.55,2.0,1.45),C3=cek(p,a-.5,1.7,1.5);sahne([{s:'Cengo: Vurma abi! Vurma ne olur!',a:C1,b:C2,k:V3(c.x,y0+1.3,c.z)},{s:'Cengo: Üç bin lira abi. Üç bin liraydı borcum, her gün kapıma geliyorlardı.'},{s:'Cengo: Arka kapıyı söyledim sadece. Kadir abiyi vuracaklarını bilmiyordum, yemin ederim.',a:C3,b:C3,k:V3(c.x,y0+1.45,c.z)},{s:'Cengo: Ne dersen o abi. Git de, gideyim.',a:C2,b:C1,k:V3(c.x,y0+1.35,c.z)}],
   {secim:SV.cengo?null:[['Affet: "Son şansın bu Cengo."',()=>cengoSec(1)],['Kov: "Bir daha Çekmeköy\'de görünme."',()=>cengoSec(2)]],kapa:()=>{if(!SV.cengo)cengoSec(1)},isik:isikV(cek(p,a+1.1,3.4,1.9),V3(c.x,y0+1.2,c.z),26),kisi:{cengo:{x:c.x,z:c.z,yaw:c.yaw}}})},
 kacirma3(){const e=EV.ila,ax=Math.atan2(e.kapi.x-e.x,e.kapi.z-e.z),i={x:e.kapi.x+Math.sin(ax)*.7,z:e.kapi.z+Math.cos(ax)*.7},o={x:e.kapi.x+Math.sin(ax)*2.1,z:e.kapi.z+Math.cos(ax)*2.1},y0=groundY(i.x,i.z);if(P.inCar)exitCar(true);if(!P.inCar)dur(o,ax+PI,.8);const b=EC.m;if(b){EC.m=1;EC.sb=null}EC.gizle=1;
  const p=V3((i.x+o.x)/2,y0,(i.z+o.z)/2),C1=cek(p,ax+1.45,2.9,1.55),C2=cek(p,ax+1.2,2.3,1.5),C3=cek(V3(i.x,y0,i.z),ax+.5,1.55,1.55);const son=()=>{EC.gizle=0;if(b){EC.m=0;EC.sb=null}SV.ecet=Math.max(1,SV.ecet);SV.ece=Math.min(10,(SV.ece||0)+2);saveGame()};
  sahne([{s:'İlayda: Titremiyorum. Soğuktan bu.',a:C1,b:C2,k:V3(p.x,y0+1.25,p.z)},{s:'İlayda: Abim boksördü demiştim ya. Birine kafa attım. Burnu kırıldı galiba.'},{s:'İlayda: Geleceğini biliyordum. Yani... umuyordum.',a:C3,b:C3,k:V3(i.x,y0+1.48,i.z)},{s:'İlayda: Bitir şu işi. Ama geri gel. Limonata borcun var bana.'}],{kisi:{ila:{x:i.x,z:i.z,yaw:ax}},son,kapa:son,isik:isikV(cek(p,ax+.9,3.6,1.9),V3(i.x,y0+1.2,i.z),15)})},
 final(){const z=9.4,L=[['kadir',-.7],['ila',.55],['cemal',1.75],['tarik',-1.95],['rifat',3.0],['buse',-3.1]];if(affetti())L.push(['cengo',4.2]);const K={};for(const[k,x]of L){const p=N('us',x,z+Math.abs(x)*.10);K[k]={x:p.x,z:p.z,yaw:Y('us',-x*.10,1)}}const o=N('us',-1.9,z+2.0);if(P.inCar)exitCar(true);dur(o,Math.atan2(K.kadir.x-o.x,K.kadir.z-o.z),-.9);EC.gizle=1;
  const y0=groundY(o.x,o.z),y=q=>(q.y+=y0,q),kk=K.kadir,ii=K.ila,cc=K.cemal;const D=(q,h=1.5)=>V3(q.x,y0+h,q.z);let hv=0;const fis=()=>{if(!hv)return;hvai();setTimeout(fis,500+R()*600)};
  const son=()=>{hv=0;EC.gizle=0;jenerik(0)};
  sahne([{s:'Kadir: Bitti mi?',a:y(N('us',1.0,z+3.0,1.7)),b:y(N('us',.5,z+2.5,1.62)),k:D(kk,1.45)},{s:'Kadir: ...Bitti kardeşim. Gerçekten bitti.'},
   {s:'Usta Cemal: Dükkânım geri geldi. Senin arabanın tamiri ömür boyu benden. Yağını sen alırsın ama.',a:y(N('us',.9,z+1.9,1.6)),b:y(N('us',1.1,z+1.8,1.58)),k:D(cc)},
   {s:'Rıfat Amca: Kırk yıldır bu yollardayım. İlk defa akşam ezanından sonra kapılar açık.',a:y(N('us',2.2,z+2.2,1.55)),b:y(N('us',2.5,z+2.0,1.55)),k:D(K.rifat,1.4)},
   ...(affetti()?[{s:'Cengo: Abi ben arka kapıyı açık bıraktım, biliyorsun. Borcum bitti mi şimdi?',a:y(N('us',3.4,z+2.4,1.6)),b:y(N('us',3.7,z+2.2,1.6)),k:D(K.cengo)}]:[]),
   {s:'İlayda: Geri geldin. Söz verdiğin gibi.',a:y(N('us',.1,z+1.7,1.6)),b:y(N('us',.3,z+1.5,1.58)),k:D(ii,1.45),f:()=>{hv=1;fis()}},{s:'Kadir: Bundan sonra bu sokakta kimse kimseden haraç almaz. Biz de almayız.',a:y(N('us',.8,z+2.3,1.6)),b:y(N('us',.3,z+1.9,1.6)),k:D(kk)},
   {s:'Kadir: Hadi, yakın şu mangalı!',a:y(N('us',2.6,z+5.5,1.7)),b:y(N('us',2.8,z+6.6,2.8)),k:D({x:(kk.x+ii.x)/2,z:(kk.z+ii.z)/2},1.3),k2:D({x:(kk.x+ii.x)/2,z:(kk.z+ii.z)/2},3.6)},{s:' ',d:9,a:y(N('us',6.2,z+4.6,2.2)),b:y(N('us',7.4,z+5.4,1.9)),k:y(N('us',.2,6,3.0)),k2:y(N('us',-3,-6,11.5)),f:()=>jenerik(1)}],{kisi:K,son,kapa:son,isik:isikV(y(N('us',1.2,z+8,1.8)),D(ii,1.2),42)})}};
export function sahneBasla(k){if(!g.on)return;if(sahneVar())sahneSon(1);if(S[k])try{S[k]()}catch(e){console.error(e);zorla=null}}
export function sahneKes(){if(sahneVar()&&g.ui.open==='sahne')sahneSon(1)}
// ---- havai fişek ve jenerik
function hvai(){const V=city.ven.us,p=V.W((R()-.5)*30-2,-14+(R()-.5)*12),h=17+R()*9,c=sec([[7,1.6,.5],[1,4.5,7],[6,5,1.2],[1.2,6,2],[6,1.2,5]]);for(let i=0;i<60;i++){const a=R()*6.283,u=Math.acos(2*R()-1),v=8+R()*3;g.fx.p(p.x,h,p.z,Math.sin(u)*Math.cos(a)*v,Math.cos(u)*v,Math.sin(u)*Math.sin(a)*v,1.15,.35,c[0],c[1],c[2],1,1.3+R()*.8,2,2.4,1.0)}play('boom',{g:.22,r:1.7})}
function jenerik(ac){const e=document.getElementById('jen');if(!e)return;e.hidden=!ac;if(!ac)return;e.innerHTML='';e.append(el('small','','SON'),el('b','','Mekân: Çekmeköy'),el('span','','İndirilen Karaçam adamı: '+SV.kills+'  ·  Kasa: '+SV.money.toLocaleString('tr-TR')+' ₺'),el('span','',affetti()?'Cengo affedildi':'Cengo mahalleden gitti'))}
// ---- görev bitince gelen telefonlar (yalnız ilk bitirişte)
const B={
 basildi:()=>ara('Kadir',['Ambulanstayım, iyiyim. Köşebaşına adam dikmişler kardeşim, oradan başla.','Pano mekânda. Arkadaşını da al, tek gitme.']),
 kose:()=>ara('Kadir',['Köşe temiz ha? Hastanede hemşireye anlattım, inanmadı.','Sıra kıraathanede. Babamın masası hâlâ orada duruyor.']),
 kahve:()=>ara('Kadir',['Kıraathane bizde! Çayı ben demlerim, bir çıkayım buradan.']),
 emanet:()=>ara('Karaçam Baba',['Çantam sendeymiş delikanlı.','Bana burada Baba derler. Kadir\'in omzu ilk uyarıydı.','Çantayı bırak, mahallemden çık. Bunu bir daha söylemem.','...Susuyorsun. İyi. Susmayı bilen uzun yaşar.'],{f:()=>g.ui.note('Kadir hastaneden çıktı, mekânda seni bekliyor')}),
 sanayi:()=>ara('Usta Cemal',['O dükkân yirmi yıl benimdi evlat. Bir gecede elimden aldılar.','Sağ ol. Ama Baba bunu yanına bırakmaz, gözünü aç.']),
 savunma:()=>ara('Kadir',['Kardeşim bir şey diyeceğim. Bunlar arka kapıdan geldi.','O kapıyı kaç kişi biliyor? İçimizden biri konuşmuş.','Barda Tarık her şeyi duyar. Git bir sor.']),
 kostebek:()=>affetti()?ara('Cengo',['Abi... Kadir abi hiç ses çıkarmadı, bir çay koydu önüme. Vursa daha iyiydi.','Karaçam\'ın malı depoda, onu da söyleyeyim. Said Nursi Caddesi\'nde.']):ara('Kadir',['Gitti demek. On yıldır her düğünümüzde oynardı o.','Neyse. Karaçam\'ın bütün malı depoda. Yakalım gitsin.']),
 depo:()=>ara('Karaçam Baba',['Yirmi yıllık malımı yaktın.','Bak delikanlı, ben senden daha bir şey almadım.','Almayı bilirim. Bunu unutma.']),
 konvoy:()=>{EC.m=0;EC.sb=null;ara('Buse',['Ben Buse, İlayda\'nın arkadaşı! Kız dün gece eve gitmemiş.','Dövmeci dükkânının kapısı açık, telefonu yerde. Bir şey oldu ona!'],{f:()=>ara('Karaçam Baba',['Siyah giyen bir kız var burada. Limonata istiyor.','Yaktığın depoda oturuyoruz. Gel, konuşalım.'],{b:3,f:()=>g.ui.note('İlayda kaçırıldı. Panodan görevi başlat','bad')})})},
 kacirma:()=>ara('Kadir',['Kız evinde ya, gerisi boş. Bu artık para işi değil kardeşim.','Kulüpte haraç defteri var. Kim ne ödemiş hepsi yazıyor. Onu al.'],{b:5}),
 kulup:()=>ara('Kadir',['Defter bende. İki yüz esnaf, yirmi yıl. İnsanın midesi kalkıyor.','Holding\'e böyle girilmez. Önce elektriğini kes. İki trafo var, aynı anda düşecek.']),
 trafo:()=>{ara('Karaçam Baba',['Işıklarımı söndürmüşsün. Karanlıktan korkacak yaşı geçtim ben.','Gel. Ofisteyim.']);if(affetti())ara('Cengo',['Abi benim, Cengo. Holding\'in arka kapısı bu gece kilitsiz, ben açtım.','İçerideki adamların yarısını da kandırıp yolladım. Borcum borç.'],{b:3});else ara('Kadir',['Kapıda adam çok olacak. Yeleğini giy, çocukları da çağır.'],{b:3})},
 holding:()=>ara('Kadir',['Bir haftadır kapıda kuyruk var. Esnaf defterini yakmaya geliyor.','Karaçam\'ın kalan adamları köşelerde. Onları da temizleyelim, acelesi yok.'],{b:12})};
export function hikSon(ad){const i=MIS.findIndex(m=>m.n===ad);if(i<0||i<SV.hk)return;SV.hk=i+1;saveGame();setTimeout(()=>{if(g.on&&!g.M)B[MIS[i].id]&&B[MIS[i].id]()},4200)}
// görev başında, sesi olmayan görevler için kısa telefon
const G0={kacirma:['Yanık depo karanlık. Gürültü yapma, adamlar İlayda\'nın yanında.'],trafo:['Trafolar iki ayrı sokakta. Biri düşünce ötekine koş, yedek devreye girmesin.']};
export function hikBas(id){sus();if(G0[id])ara('Kadir',G0[id],{b:3.5})}
// ---- mahalleli tanır
const MAHL=[['Kadir abi nasıl? Geçmiş olsun.','Sen o mekânın sahibi değil misin?'],['Kıraathane açılmış, babam ağladı sevinçten.','Dikkat et kardeşim, adını soruyorlar.'],['Karaçam\'ın adamları artık bu sokaktan geçmiyor.','Bizim dükkândan bu ay para istemediler. Sizin sayenizde.'],['Helal olsun! Ne yersen bizden.','Çocuklar sokakta top oynuyor, duydun mu?','Allah razı olsun sizden.']];let mz=20;
function mahalle(dt){mz-=dt;if(mz>0||g.M||P.inCar||P.dead||g.stars||g.ui.open||g.prog<1||AK||Q.length||insideVen(P.x,P.z))return;mz=1;for(const p of T.peds.values())if(!p.dead&&!p.lk&&p.st<2&&Math.hypot(p.x-P.x,p.z-P.z)<4.2){mz=70+R()*50;const k=g.prog>=MIS.length?3:g.prog>8?2:g.prog>2?1:0;g.ui.note('Mahalleli: '+sec(MAHL[k]));return}}
// Kadir'le konuşma
const KL=()=>{const p=g.prog,m=MIS[p];if(p>=MIS.length)return sec(['Bak şu sokağa. On yıl önce böyleydi işte.','Kalan köşeleri de alalım, sonra bir hafta uyurum.','Baba\'nın koltuğu sanayide yakılmış. Cemal ateşinde çay demlemiş.']);return({savunma:'Omuz sızlıyor ama buradayım. Bu gece gelecekler, hazır ol.',kostebek:'Arka kapıyı biri söyledi onlara. Tarık bir şey biliyordur.',depo:'Depoyu yakarsak bacağından vurmuş oluruz.',konvoy:'Silah geliyormuş onlara. Yolda alalım, bize de lazım.',kacirma:'Kızı oradan çıkar kardeşim. Başka hiçbir şey umurumda değil.',kulup:'Kulüpteki kasada haraç defteri var. Para kalsın, defteri al.',trafo:'İki trafo, aynı anda. Tek başınaysan koşacaksın.',holding:'Son iş. Dönünce mangal yakacağız, söz.',sanayi:'Cemal\'in dükkânını geri verelim adama. Yirmi yılını oraya gömmüş.'})[m.id]||'Pano orada kardeşim. Sıradaki iş: '+m.n+'.'};
export function hikYakin(E,pr){const a=A.kadir;if(!a||!a.on||a.o.yat||g.M&&kimlik()==='basildi'||Math.hypot(a.o.x-P.x,a.o.z-P.z)>1.9)return false;g.ui.tip=E+': Kadir\'le konuş';if(pr){sus();ara('Kadir',[KL()],{tel:0,b:0})}return true}
// ---- her kare
let ic=0,baba=0;
export function stepHikaye(dt){const id=kimlik(),s=g.M?g.M.s:-1;telefonAdim(dt);mahalle(dt);if(id==='kostebek')kz=g.time;
  if(id==='kostebek'&&s>=3&&!cgYer){const c=courier();if(c)cgYer={x:c.x+Math.cos(c.yaw)*1.75,z:c.z-Math.sin(c.yaw)*1.75,yaw:c.yaw+PI/2}}else if(id!=='kostebek')cgYer=null;
  if(kayip()&&EC.m){EC.m=0;EC.sb=null}
  // Baba'nın son sözü
  let bs=0;for(const n of g.npcs.values())if(n.type==='boss'){bs=1;if(n.dead&&!baba){baba=1;if(Math.hypot(n.x-P.x,n.z-P.z)<40)ara('Karaçam Baba',['Bu sokaklar... kimsenin olmadı delikanlı.','Bir gün senin kapına da... biri gelir.'],{tel:0,b:.6})}}if(!bs)baba=0;
  const w=istenen(),c=g.gfx.cam.position;for(const k in KISI){const o=w[k];let a=A[k];const d=o?Math.hypot(o.x-c.x,o.z-c.z):99;if(!o||d>70){if(a){a.on=0;a.A.group.visible=false}continue}if(!a){const K=KISI[k],q=new Actor(K.m);if(K.t)q.tint(...K.t);g.gfx.scene.add(q.group);a=A[k]={A:q}}a.on=1;a.o=o;const G=a.A.group,y0=insideVen(o.x,o.z)?0:groundY(o.x,o.z);G.visible=true;a.A.setLod(d<12?0:1);
    if(o.yat){a.A.update(dt,{});yerlestir(a.A,{x:o.x,z:o.z,y:.14,yaw:o.yaw,p:1},y0,g.time)}else{G.rotation.set(0,o.yaw,0);G.position.set(o.x,y0,o.z);const kon=konusan()===k||AK&&!AK.tel&&AK.kim===KISI[k].ad;const u=Math.hypot(P.x-o.x,P.z-o.z),b=Math.atan2(Math.sin(Math.atan2(P.x-o.x,P.z-o.z)-o.yaw),Math.cos(Math.atan2(P.x-o.x,P.z-o.z)-o.yaw));a.b=(a.b||0)+((u<5&&u>.3?Math.max(-.8,Math.min(.8,b)):0)-(a.b||0))*Math.min(1,dt*4);a.A.update(dt,{sit:o.sit,look:a.b,anlat:kon?1:0})}}
  // sandalye, trafolar
  const h=w.ila&&w.ila.bag;if(h&&!SN)SN=mesh([...sandalye(),box(.50,.06,.34,0,.98,-.02,'#b59a63'),box(.50,.06,.34,0,1.10,-.02,'#b59a63')]);if(SN){SN.visible=!!h;if(h){SN.position.set(w.ila.x,0,w.ila.z);SN.rotation.y=w.ila.yaw}}
  const t=id==='trafo';if(t&&!TR){TR=TRF().map(p=>{const m=mesh(trafo());m.position.set(p.x,groundY(p.x,p.z),p.z);{const q=nearRoad(p.x,p.z,0);m.rotation.y=Math.atan2(q.x-p.x,q.z-p.z)}m.seg=city.solid.box(p.x,p.z,1.5,.9,m.rotation.y,-.1,2);return m})}if(TR)TR.forEach((m,i)=>{if(m.visible!==t||m.ilk===undefined){m.ilk=1;for(const q of m.seg)city.solid.s[q].on=t}m.visible=t;if(t&&g.M.s>0&&R()<dt*3){g.fx.p(m.position.x,1.6,m.position.z,(R()-.5)*3,2+R()*2,(R()-.5)*3,.10,.04,3,5,8,.95,.4,1,6,1)}})}
export function hikSil(){sus();zorla=null;jenerik(0)}
