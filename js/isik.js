// Yere vuran ışıklar (kamp feneri, mangal közü, farlar) ve arabanın kontağı
import * as THREE from 'three';
import {g,P,insideVen,rideCar} from './game.js';import {city,groundY} from './city.js';import {CARS} from './tasit.js';import {S,KEYN} from './settings.js';import {play} from './audio.js';import {grills} from './mangal.js';import {fenerler} from './otur.js';
// ---------- kontak: c.kon 1 çalışıyor, 0 kapalı; c.mars marş süresi; c.kk gaz bırakılana kadar kendiliğinden çalışmasın
export const calisir=c=>!!(c&&c.kon&&!c.wr&&!c.pt);
function mars(c){if(c.mars>0||c.wr||c.pt)return;c.mars=.55;play('mars',{g:.6,r:c.t?1.3:1})}
export function kontakBas(){const c=P.inCar?P.drv?P.car:null:P.car&&Math.hypot(P.car.x-P.x,P.car.z-P.z)<3.6?P.car:null;if(P.dead)return;if(P.inCar&&!P.drv){g.ui.note('Kontak şoförde');return}if(!c)return;if(c.wr||c.pt){g.ui.note('Bu motor çalışmaz, önce tamir lazım');return}
  if(c.kon||c.mars>0){c.kon=0;c.mars=0;c.kk=1;c.nit=0;play('vites',{g:.4,r:.55});g.ui.note('Kontak kapandı')}else if(P.inCar)mars(c);else g.ui.note('Çalıştırmak için bin')}
// sürücü girdisi: kontak kapalıyken gaz marşa basar, motor çalışana kadar yalnız fren tutar
export function kontakSur(c,dt,I){if(c.mars>0){c.mars-=dt;if(c.mars<=0){c.mars=0;c.kon=1}}if(c.kon)return I;const gaz=I.fwd||I.back&&Math.abs(c.v)<.6;if(!gaz)c.kk=0;else if(!c.kk)mars(c);return{...I,fwd:0,back:I.back&&c.v>.6?1:0,sprint:0}}
export function kontakIndi(c){if(!calisir(c))return;c.mars=0;g.ui.note((g.gfx.time==='gunduz'?'Motor çalışıyor':'Farlar yanık kaldı')+' · '+KEYN(S.keys.kontak)+': kontağı kapat')}
export const kontakTip=()=>!P.inCar&&P.car&&P.car.kon&&!P.car.wr&&!P.car.pt&&Math.hypot(P.car.x-P.x,P.car.z-P.z)<2.6?KEYN(S.keys.kontak)+': Kontağı kapat':'';
// gerçek far ışığı tek: önce bindiğim araba, yoksa çalışır bırakılmış en yakın araba
let far=null;const uz=c=>Math.hypot(c.x-P.x,c.z-P.z);function*calisan(){if(P.car&&calisir(P.car))yield P.car;for(const r of g.rem.values())if(r.car&&!(r.gec>g.time)&&calisir(r.car))yield r.car}
export function farArac(){const b=P.inCar?rideCar():null;if(calisir(b))return far=b;let e=null,d=85;for(const c of calisan()){const u=uz(c)-(c===far?5:0);if(u<d){d=u;e=c}}return far=e}
// ---------- yer ışığı: altındaki zeminin kendi rengini parlatır, çizgi ve doku kaybolmaz
let TX=null;const doku=()=>{if(TX)return TX;const yap=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),d=x.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const v=Math.max(0,Math.min(1,f((i+.5)/w,(j+.5)/h)))*255,k=(j*w+i)*4;d.data[k]=d.data[k+1]=d.data[k+2]=v;d.data[k+3]=255}x.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;return t};
  const ys=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},G=(x,s)=>Math.exp(-x*x/(2*s*s));
  // yuvarlak: ortası parlak, kenarı yumuşak; huzme: iki far, ileri doğru açılıp söner (v=0 tampon)
  return TX=[yap(128,128,(u,v)=>{const r=Math.hypot(u-.5,v-.5)*2;return(.34/(.34+r*r*3.2))*(1-ys(.55,1,r))}),yap(128,256,(u,v)=>{v=1-v;const x=(u-.5)*2,a=.085+v*.10,w=.10+v*.42;return(G(x-a,w*.55)+G(x+a,w*.55))*.72*ys(0,.10,v)*(1-ys(.35,1,v))*(1-ys(.75,1,Math.abs(x)))})]};
const H=[];let hn=0;const NX=[10,6],NZ=[10,12];
function yama(i,t){let q=H[i];if(q&&q.t!==t){g.gfx.scene.remove(q.m);q.m.geometry.dispose();q.m.material.dispose();q=null}if(q)return q;const G=new THREE.PlaneGeometry(1,1,NX[t],NZ[t]),M=new THREE.MeshBasicMaterial({map:doku()[t],transparent:true,depthWrite:false,fog:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,blending:THREE.CustomBlending,blendSrc:THREE.DstColorFactor,blendDst:THREE.OneFactor});const m=new THREE.Mesh(G,M);m.frustumCulled=false;m.renderOrder=2;m.userData.uv=Float32Array.from(G.attributes.uv.array);g.gfx.scene.add(m);return H[i]={m,t,k:''}}
// x,z: yerin merkezi (huzmede tampon), a: yön, w: genişlik, l: boy
function koy(t,x,z,a,w,l,renk,g0){const q=yama(hn++,t),k=[x.toFixed(2),z.toFixed(2),a.toFixed(2),w,l.toFixed(1)].join();q.m.visible=true;q.m.material.color.set(renk).multiplyScalar(g0);if(q.k===k)return;q.k=k;const p=q.m.geometry.attributes.position,uv=q.m.userData.uv,s=Math.sin(a),c=Math.cos(a);for(let i=0;i<p.count;i++){const u=(uv[i*2]-.5)*w,v=(t?uv[i*2+1]:uv[i*2+1]-.5)*l,X=x+c*u+s*v,Z=z-s*u+c*v;p.setXYZ(i,X,groundY(X,Z)+.028,Z)}p.needsUpdate=true}
const O={},EK=[];export const isikEk=o=>EK.push(o);let sesli=0;
export function stepIsik(dt){hn=0;const n=g.gfx.gece||0,gun=g.gfx.time==='gunduz',cx=g.gfx.cam.position,U=o=>Math.hypot(o.x-cx.x,o.z-cx.z);
  for(const o of EK)o.f&&o.f(Math.min(1,n*1.3));if(n>.06){for(const o of EK)if(hn<3&&U(o)<90)koy(0,o.x,o.z,0,o.r,o.r,o.c,o.k*Math.min(1,n*1.3));for(const o of fenerler())if(hn<8&&U(o)<90&&!insideVen(o.x,o.z))koy(0,o.x,o.z,0,13,13,'#ffbe6a',(7+.35*Math.sin(g.time*9+o.x))*Math.min(1,n*1.3));
    for(const q of grills())if(hn<12&&q.vh>.12&&U(q)<60)koy(0,q.x,q.z,0,6.5,6.5,'#ff6a22',(3.4+.4*Math.sin(g.time*7+q.x))*q.vh*Math.min(1,n*1.3))}
  if(!gun)for(const c of calisan()){if(c===far||U(c)>120||hn>14)continue;const s=Math.sin(c.yaw),k=Math.cos(c.yaw),o=c.t?.9:(c.C.i.L||2),x=c.x+s*o,z=c.z+k*o,m=Math.min(17,city.solid.ray(x,.6,z,s,0,k,17,O)+.4);if(m>1.5)koy(1,x,z,c.yaw,(c.t?5:8)*(.35+.65*m/17),m,'#ffe9c4',(c.t?4:6)*Math.min(1,.25+n))}
  for(let i=hn;i<H.length;i++)if(H[i])H[i].m.visible=false;
  // çalışır bırakılan araba rölantide duyulur
  if(!P.inCar){let b=null,d=26;for(const c of calisan())if(Math.abs(c.v)<1){const u=uz(c);if(u<d){d=u;b=c}}if(b||sesli){const v=b?.15*5/(5+d)*(1-d/26):0,L=b&&b.t?g.motL:g.engL,D=L===g.motL?g.engL:g.motL;L.set(v,b&&b.t?.95:.60,Math.max(450,1500-d*45));D.set(0);sesli=b?1:0}}else sesli=0}
