// Çakar: ön ızgara, ön cam ve arka camda kırmızı-mavi-beyaz flaşlar, yerde ışık izi
import * as THREE from 'three';
let M=null,G=null,Z={};const PI=Math.PI;
function mal(){if(M)return M;const l=(c,e)=>new THREE.MeshStandardMaterial({color:c,emissive:e,emissiveIntensity:0,roughness:.2});
  const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d'),q=x.createRadialGradient(64,64,3,64,64,63);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.22,'rgba(255,255,255,.42)');q.addColorStop(.6,'rgba(255,255,255,.10)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(cv);
  const gl=c=>new THREE.MeshBasicMaterial({map:t,color:c,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,fog:false,polygonOffset:true,polygonOffsetFactor:-6}),sp=c=>new THREE.SpriteMaterial({map:t,color:c,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,fog:false});
  G={led:new THREE.BoxGeometry(.105,.026,.012),kut:new THREE.BoxGeometry(.125,.044,.022),pl:new THREE.PlaneGeometry(1,1)};
  return M={kut:new THREE.MeshStandardMaterial({color:'#08090a',roughness:.5}),off:[l('#5a0f10','#000'),l('#0f1d5a','#000'),l('#9aa0a6','#000')],on:[l('#a01515','#ff1410'),l('#1a34a0','#1a48ff'),l('#dfe6ee','#e8f0ff')],yer:[gl('#ff1a12'),gl('#1c49ff')],par:[sp('#ff2a1c'),sp('#2f5cff'),sp('#dfe9ff')]}}
// flaş düzeni: kırmızı çift, beyaz kısa, mavi çift
const vur=(p,a)=>{for(const[b,s]of a)if(p>=b&&p<b+s){const u=(p-b)/s;return Math.min(1,Math.min(u,1-u)*5)}return 0};
export function cakarAn(t,gece){if(!M)return;const p=t*1.35%1,k=[vur(p,[[0,.13],[.18,.13]]),vur(p,[[.5,.13],[.68,.13]]),vur(p,[[.36,.09],[.87,.09]])];for(let i=0;i<3;i++){M.on[i].emissiveIntensity=k[i]*(i===2?5:9);M.par[i].opacity=k[i]*(gece?.75:.42)}for(let i=0;i<2;i++)M.yer[i].opacity=k[i]*(gece?.34:.07)}
// ön yüzün z'si: gövde köşelerinden
function onZ(C,x,y){const k=C.k+x;if(Z[k])return Z[k];let z=-9;for(const n of['boya','mek']){const a=C.d.G[n].attributes.position.array;for(let i=0;i<a.length;i+=3)if(Math.abs(Math.abs(a[i])-x)<.07&&Math.abs(a[i+1]-y)<.03&&a[i+2]>z)z=a[i+2]}return Z[k]=z}
export function cakarTak(C){const m=mal(),I=C.i,g=new THREE.Group();g.led=[];g.par=new THREE.Group();const led=(x,y,z,i,r=0,s=1)=>{const h=new THREE.Group();h.position.set(x,y,z);h.rotation.y=r;h.scale.setScalar(s);const a=new THREE.Mesh(G.kut,m.kut),b=new THREE.Mesh(G.led,m.off[i]);b.position.z=.009;h.add(a,b);g.add(h);g.led.push([b,i])},par=(x,y,z,i,s)=>{const q=new THREE.Sprite(m.par[i]);q.position.set(x,y,z);q.scale.setScalar(s);g.par.add(q)};
  const yy=C.k==='ates'?.42:.50,z=onZ(C,.27,yy)+.004;for(const s of[1,-1]){led(s*.27,yy,z,s>0?0:1);par(s*.27,yy,z+.05,s>0?0:1,.95)}
  g.on2=new THREE.Group();g.add(g.on2);const f=I.pf[1],y=f[1]-.062,zz=f[0]+.015;for(const[x,i]of[[.40,0],[.27,2],[-.27,2],[-.40,1]]){led(x,y,zz,i,0,.95);g.on2.add(g.led[g.led.length-1][0].parent);par(x,y,zz+.12,i,.6);g.on2.add(g.par.children[g.par.children.length-1])}
  const r=I.pr,ry=r?r[3][1]+.075:I.H-.16,rz=r?r[3][0]+.30:-I.L-.012;for(const[x,i]of[[.24,0],[-.24,1]]){led(x,ry,rz,i,PI,1.1);par(x,ry,rz-.35,i,.7)}
  g.yer=new THREE.Group();for(const s of[1,-1]){const q=new THREE.Mesh(G.pl,m.yer[s>0?0:1]);q.rotation.x=-PI/2;q.scale.set(6.4,8.5,1);q.position.set(s*1.9,.02,.5);q.renderOrder=2;g.yer.add(q)}
  g.par.visible=g.yer.visible=false;g.add(g.par);for(const q of g.on2.children)if(q.isSprite)q.visible=false;g.on=0;g.ac=on=>{if(g.on===on)return;g.on=on;for(const[b,i]of g.led)b.material=on?m.on[i]:m.off[i];g.par.visible=g.yer.visible=!!on;for(const q of g.on2.children)if(q.isSprite)q.visible=!!on};return g}
