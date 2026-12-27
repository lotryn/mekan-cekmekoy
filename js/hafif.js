// Hafif görüntü: ekran kartı zayıf bilgisayarda gölgelendirici, geometri ve doku yükünü kökten azaltır. Açılışta karar verilir.
import * as THREE from 'three';import {S} from './settings.js';
export const HAF=S.pre==='hafif';export const LK=HAF?.45:1;
if(HAF){const C=THREE.ShaderChunk,k='lights_physical_pars_fragment',o=C[k];const n=o.replace(/#define RE_Direct\s+RE_Direct_Physical/,'#define RE_Direct RE_Direct_Hafif');
  if(n!==o){const i=n.indexOf('#define RE_Direct RE_Direct_Hafif');C[k]=n.slice(0,i)+`void RE_Direct_Hafif(const in IncidentLight L,const in vec3 gp,const in vec3 gn,const in vec3 gv,const in vec3 gc,const in PhysicalMaterial m,inout ReflectedLight r){float d=saturate(dot(gn,L.direction));vec3 e=d*L.color;float p=mix(140.,3.,m.roughness);r.directSpecular+=e*m.specularColor*pow(saturate(dot(gn,normalize(L.direction+gv))),p)*(p+2.)*.035;r.directDiffuse+=e*m.diffuseContribution*.3183;}
`+n.slice(i)}
  // dokular: yarı boy; haritalar ve tabelalar olduğu gibi
  const L=THREE.TextureLoader.prototype,yk=L.load;L.load=function(u,ok,pr,er){const m=/(^|\/)(c|w|lm)_[^/]*$/.test(u);return yk.call(this,u,t=>{if(m){const i=t.image,b=Math.max(i.width,i.height),mx=/\/w_/.test(u)?(b>1100?b/2.7:b/2):b/2;if(b>300){const f=mx/b,c=document.createElement('canvas');c.width=Math.max(1,Math.round(i.width*f));c.height=Math.max(1,Math.round(i.height*f));c.getContext('2d').drawImage(i,0,0,c.width,c.height);t.image=c;t.needsUpdate=true}}ok&&ok(t)},pr,er)}}
// gölgelendirici sadeleştirme: ayrıntı dalları derlemeden önce atılır
export const sade=s=>{if(HAF)s.fragmentShader=s.fragmentShader.replace(/uniform float ([^;]*?),uDet;/g,'uniform float $1;const float uDet=0.;').replace(/uniform float uDet;/g,'const float uDet=0.;')};
// ---- gölge yerine ayak altı koyuluğu
let gm=null;const N=72,M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),p=new THREE.Vector3(),b=new THREE.Vector3();
export function lekeler(sahne,L){if(!gm){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),r=x.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'rgba(0,0,0,.62)');r.addColorStop(.55,'rgba(0,0,0,.40)');r.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=r;x.fillRect(0,0,64,64);const g=new THREE.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);gm=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),N);gm.frustumCulled=false;gm.renderOrder=1;sahne.add(gm)}
  let n=0;for(const[X,Y,Z,w,d,a]of L){if(n>=N)break;q.setFromEuler(e.set(0,a,0));gm.setMatrixAt(n++,M.compose(p.set(X,Y+.035,Z),q,b.set(w,1,d)))}gm.count=n;gm.visible=n>0;gm.instanceMatrix.needsUpdate=true}
export const lekeKapat=()=>{if(gm)gm.visible=false};
