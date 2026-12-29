// Büfe ve sigara: paket al, yak, nefes çek; duman herkesin ekranında çıkar
import * as THREE from 'three';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {g,P,SV,ev,equip,saveGame,insideVen} from './game.js';import {city,groundY,nearRoad} from './city.js';import {box,rod,MG,evde} from './mangal.js';import {Actor} from './chars.js';import {KIZ} from './kizlar.js';import {EC} from './ece.js';import {play} from './audio.js';import {S,KEYN} from './settings.js';import {kimler} from './otur.js';
const R=Math.random,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export const PAKET=90,DAL=20,EN=100;const OMUR=95;
// ---------- dal modeli: filtre 0'da, uç +Z yönünde
let MT=null;function dal(){MT??={k:new THREE.MeshStandardMaterial({color:'#f3f0e8',roughness:.9}),f:new THREE.MeshStandardMaterial({color:'#c98a45',roughness:.9}),kul:new THREE.MeshStandardMaterial({color:'#77736d',roughness:1})};const G=new THREE.Group(),c=(r,l,m)=>{const q=new THREE.CylinderGeometry(r,r,l,10);q.rotateX(Math.PI/2);q.translate(0,0,l/2);const k=new THREE.Mesh(q,m);k.frustumCulled=false;G.add(k);return k};
  G.f=c(.0041,.024,MT.f);G.k=c(.0039,.060,MT.k);G.k.position.z=.024;G.kul=c(.0038,.007,MT.kul);G.kor=c(.0041,.0035,new THREE.MeshBasicMaterial({color:'#ff5a18'}));G.uc=.09;return G}
function yak(G,o,ic){const L=.060*(1-.72*cl(1-o,0,1));G.k.scale.z=L/.060;G.kor.position.z=.024+L;G.kul.position.z=.0272+L;G.kul.scale.z=.5+1.1*Math.abs(Math.sin(o*19));G.uc=.027+L;G.kor.material.color.set('#ff5216').multiplyScalar(.9+3.4*ic)}
// ---------- zaman çizgisi: q.c geçen süre, q.y ilk yakış
const YAKIS=1.35;function hal(q){if(q.c==null)return{u:0,ic:0,uf:0,al:0};let t=q.c;if(q.y){if(t<YAKIS)return{u:ss(0,.4,t),ic:0,uf:0,al:t>.45&&t<1.2?1:0};t=t-YAKIS+.45}return{u:ss(0,.45,t)*(1-ss(1.35,1.85,t)),ic:ss(.45,.7,t)*(1-ss(1.15,1.35,t)),uf:t>1.65&&t<2.9?1:0,al:0,son:t>3.1}}
const cekis=(q,y)=>{q.c=0;q.y=y?1:0;q.cs=0};
export const sigU=q=>q&&q.m===1?hal(q).u:null; // el kipinde kolun kalkışı
// ---------- oyuncu
export function sigara(){if(P.dead)return;if(P.sg){at();return}if(evde('sigara')<1){g.ui.note('Sigaran yok. '+(B.p?'Nuri Bakkal\'dan al, '+PAKET+' ₺':''));return}if(!P.inCar&&!P.bos&&!(g.M&&[...g.npcs.values()].some(n=>n.team===1&&!n.dead&&n.st>0&&Math.hypot(n.x-P.x,n.z-P.z)<45)))equip(0);
  SV.dolap.sigara--;saveGame();P.sg={l:OMUR,n:1,m:1,t:9,c:0,y:1,cs:0};g.ui.note('Yaktın, '+evde('sigara')+' dal kaldı · '+(P.inCar?'':'Sol tık: nefes çek · ')+KEYN(S.keys.sigara)+': at')}
export function nefes(){const q=P.sg;if(!q||q.c!=null&&!hal(q).son)return;cekis(q);q.n=q.n%90+1;q.l-=5;q.t=8+R()*5}
function at(){const q=P.sg;P.sg=null;if(!q)return;const s=Math.sin(P.yaw),k=Math.cos(P.yaw),x=P.x+s*.5-k*.2,z=P.z+k*.5+s*.2,y=groundY(P.x,P.z)+1.1;if(!P.inCar)for(let i=0;i<7;i++)g.fx.p(x+s*.4,y-1.02,z+k*.4,(R()-.5)*1.2,.4+R(),(R()-.5)*1.2,.010,.004,7,2.6,.5,1,.25+R()*.3,1,9,.6);play('slide',{g:.12,r:1.8})}
export const sgPaket=d=>{const q=P.sg;if(q)d.sg=[q.n,q.m,Math.round(q.l)]};
export function sgOku(r,d){const a=d.sg;if(!Array.isArray(a)||!a.every(v=>isFinite(+v))){r.sg=null;return}const n=+a[0];if(!r.sg)r.sg={n:-1,m:1,l:OMUR,c:null};const q=r.sg;if(q.n!==n){cekis(q,q.n===-1&&n===1);q.n=n}q.m=a[1]===2?2:1;q.l=cl(+a[2]||0,0,OMUR)}
export function sigaraVer(o){if(evde('sigara')<1)return;SV.dolap.sigara--;saveGame();play('slide',{g:.3,r:1.4});if(o.id){ev('sgv',o.id,1);g.ui.note(o.ad+' adlı arkadaşına sigara uzattın')}else{SV.dolap.sigara++;g.ui.note(KIZ[EC.k].ad+': Ben almayayım, sen iç.')}}
export function sgvEv(r){SV.dolap.sigara=Math.min(EN,evde('sigara')+1);saveGame();g.ui.note(r.name+' sana sigara uzattı · '+KEYN(S.keys.sigara)+': yak')}
// ---------- duman ve parçaların yeri
const a0=V(),a1=V(),a2=V(),q0=new THREE.Quaternion(),q1=new THREE.Quaternion(),ON=V(0,0,1);
function duman(q,uc,ag,yon,dt,h,yakin,yol){const fx=g.fx;q.d=(q.d||0)+dt*(yakin?20:9);while(q.d>1){q.d--;fx.p(uc.x,uc.y,uc.z,(R()-.5)*.05+yol.x,.16+R()*.12,(R()-.5)*.05+yol.z,.004,.045+R()*.05,.62,.64,.68,h.ic>.2?.10:.22,1.5+R()*1.1,0,-.05,.5)}
  if(h.al&&R()<dt*40)fx.p(uc.x,uc.y-.012,uc.z,0,.12+R()*.08,0,.012,.004,7,3.2,.7,.9,.09+R()*.06,1);
  if(h.uf){if(!q.us){q.us=1;if(yakin)play('yelle',{g:.07,r:.5,p:q===P.sg?null:ag,ref:2,max:10})}q.e=(q.e||0)+dt*(yakin?44:18);while(q.e>1){q.e--;const v=.75+R()*.55;fx.p(ag.x+yon.x*.05,ag.y,ag.z+yon.z*.05,yon.x*v+(R()-.5)*.22+yol.x,yon.y*v+.03+(R()-.5)*.14,yon.z*v+(R()-.5)*.22+yol.z,.018,.26+R()*.26,.60,.62,.66,q===P.sg&&FP&&FP.visible?.11:.18,1.7+R()*1.3,0,-.10,1.5)}}else q.us=0}
// aktöre tak: elde parmak arası, yoksa dudak
function takAct(a,q,h){if(!q||!a||a.rag){if(a&&a.sig)a.sig.visible=false;return null}const G=a.sig||(a.sig=dal());if(!G.parent)g.gfx.scene.add(G);a.group.updateMatrixWorld(true);const kafa=a.bones.head,ag=kafa.localToWorld(a0.set(0,.052*a.k,.118*a.k).clone()),yon=V(0,.02,1).transformDirection(kafa.matrixWorld);kafa.getWorldQuaternion(q0);
  if(q.m===2){G.position.copy(ag);G.quaternion.copy(q0).multiply(q1.setFromAxisAngle(V(1,0,0),.16))}else{const el=a.bones.Rha;G.position.copy(el.localToWorld(V(-.105,.004,.012).multiplyScalar(a.k)));el.getWorldQuaternion(q1);const d1=V(-.30,.95,.05).normalize().applyQuaternion(q1),d2=V(0,-.10,1).applyQuaternion(q0);G.quaternion.setFromUnitVectors(ON,d1.lerp(d2,h.u*.9).normalize());if(h.u>0)G.position.lerp(ag,ss(.7,1,h.u))}
  G.visible=true;yak(G,q.l/OMUR,h.ic);return{uc:V(0,0,G.uc).applyQuaternion(G.quaternion).add(G.position),ag,yon}}
let FP=null;export const fpSig=()=>!!P.sg&&!P.dead&&!g.ui.kamera;
// kendi gözümden: true dönerse el/dudak sahnesi çizilir
export function fpCiz(fa,sx,sy,bob){if(!FP){FP=dal()}if(FP.parent!==g.gfx.vm)g.gfx.vm.add(FP);const q=P.sg,fp=fpSig()&&(P.inCar?P.vfp:!P.tps);FP.visible=false;if(!fp)return false;const h=hal(q);if(q.m===2){if(P.ads>.4)return false;FP.position.set(.004+sx*.04,-.083+sy*-.03,-.115);FP.quaternion.setFromUnitVectors(ON,V(.10,-.02,-1).normalize())}else fa.sigPoz(h.u,sx,sy,bob,FP);FP.visible=true;yak(FP,q.l/OMUR,h.ic);return true}
export function stepSigara(dt){const cam=g.gfx.cam;const ile=q=>{if(q.c!=null){q.c+=dt;if(hal(q).son)q.c=null}};
  if(P.sg){const q=P.sg;if(P.dead)P.sg=null;else{const m=!P.inCar&&P.bos&&!P.sop&&!P.ot?1:2;q.m=P.ot&&P.ot.p!==1?1:m;if(P.inCar)q.m=2;if(q.y&&q.c!=null&&q.c<.5&&!q.cs){q.cs=1;setTimeout(()=>play('cakmak',{g:.45}),380)}ile(q);q.l-=dt;q.t-=dt;if(q.t<=0)nefes();if(q.l<=0){at();g.ui.note('Sigaran bitti')}}}
  {const q=P.sg,h=q?hal(q):null,tps=P.inCar?!P.vfp:P.tps,yol=P.inCar&&P.car?V((P.vx||0),0,(P.vz||0)):V();const t=takAct(P.act,q,h);if(P.act&&P.act.sig)P.act.sig.visible=!!q&&!!tps;if(q){if(tps&&t)duman(q,t.uc,t.ag,t.yon,dt,h,1,yol);else if(FP&&FP.visible&&!g.ui.kamera){const f=Math.tan(g.gfx.vmCam.fov*Math.PI/360)/Math.tan(cam.fov*Math.PI/360),uc=V(0,0,FP.uc).applyQuaternion(FP.quaternion).add(FP.position);uc.x/=f;uc.y/=f;uc.applyMatrix4(cam.matrixWorld);const yon=V(0,-.06,-1).transformDirection(cam.matrixWorld),ag=V(0,-.10,-.16).applyMatrix4(cam.matrixWorld);duman(q,uc,ag,yon,dt,h,1,yol)}}}
  for(const r of g.rem.values()){const q=r.sg,a=r.act;if(!a)continue;if(q)ile(q);const d=Math.hypot(r.rx-cam.position.x,r.rz-cam.position.z);if(!q||r.dead||d>45||!a.group.visible){if(a.sig)a.sig.visible=false;continue}const h=hal(q),t=takAct(a,q,h);if(t)duman(q,t.uc,t.ag,t.yon,dt,h,d<14?1:0,V())}
  if(B.h){const d=Math.hypot(B.x-P.x,B.z-P.z);B.h.group.visible=d<90;if(d<60){B.h.setLod(d<12?0:1);B.h.update(dt,{look:d<6?cl(Math.atan2(P.x-B.x,P.z-B.z)-B.a,-.8,.8):0})}}}
export const sigTemizle=a=>{if(a&&a.sig){g.gfx.scene.remove(a.sig);a.sig=null}};
// ---------- bakkal (bakkal.js doldurur)
export const B={p:null,h:null};
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
export function sigSatir(B0,kapat,yen){const n=evde('sigara'),o=el('div','cnr'),a=el('div');a.append(el('strong','','Sigara × '+n),el('small','',n?KEYN(S.keys.sigara)+' ile de yakarsın':'Nuri Bakkal\'da var'));o.append(a);const b=el('button','sm',P.sg?'At':'Yak');b.disabled=!n&&!P.sg;b.onclick=()=>{kapat();sigara()};o.append(b);if(n)for(const k of kimler()){const v=el('button','sm ana','Uzat: '+k.ad);v.onclick=()=>{sigaraVer(k);yen()};o.append(v)}B0.append(o)}
