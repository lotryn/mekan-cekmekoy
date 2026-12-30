// Çekmeköy: zemin, binalar, yakın detay, ağaç, lamba, park etmiş araçlar, çarpışma
import {ozelHazir,ozelKur,sil} from './ozel.js';import {sahilYol,sahilHazir,sahilKur} from './sahil.js';import {doguYol,doguKur,DG} from './dogu.js';import {yuk,yukK,araziKur,yer,yerYukle,yerAc,yerIsin,yerGiydir,yerOrnek,yerHepsi} from './arazi.js';import {sanayiKur} from './sanayi.js';import {santiyeKur} from './santiye.js';import {galeriKur} from './galeri.js';import {semtKur} from './semt.js';import {kenarBina,kenarKur,uclar} from './kenar.js';import {cephe,CEP,TEK} from './dukkan.js';import * as THREE from 'three';
import {loadGlb} from './pak.js';import {HAF,SADE} from './hafif.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {mahSet,evler,MPAL} from './mahalle.js';
import {worldMaterial,facadeMaterial,leafMaterial,TEX,G} from './mats.js';
const rnd=s=>{let a=s*1103515245+12345|0;return()=>{a=Math.imul(a^a>>>15,a|1);a^=a+Math.imul(a^a>>>7,a|61);return((a^a>>>14)>>>0)/4294967296}};
const PAL=['#e6d8b8','#efe7d6','#d9b98c','#e3c9a4','#cfd3cf','#e8e4da','#c9a98a','#dfe3dc','#d7c3a0','#b9c3c6','#e9d9c4','#c8b7a0','#d8a987','#c4cbb8','#e2ddd0','#b98d76'].map(c=>new THREE.Color(c));
const CARP=['#e8e9ea','#e8e9ea','#1d1f22','#9aa0a5','#6d1a1c','#1e3354','#b8bcc0','#2f3b34','#7f7358'].map(c=>new THREE.Color(c));
// ---------- çarpışma: duvar parçaları (x0,z0,x1,z1,y0,y1), 10 m ızgara
export class Solid{
  constructor(){this.B=new Map();this.g=new Map();this.s=[];this.C=10;this.st=0;this.mark=[]}
  key(i,j){return (i+4096)*8192+(j+4096)}
  add(x0,z0,x1,z1,y0,y1,tag=0){const id=this.s.length;this.s.push({x0,z0,x1,z1,y0,y1,tag,on:true});this.mark.push(0);const C=this.C;
    const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/4)+1;let last=-1;for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*i/n;const k=this.key(Math.floor(x/C),Math.floor(z/C));if(k!==last){let a=this.g.get(k);if(!a)this.g.set(k,a=[]);if(a[a.length-1]!==id)a.push(id);last=k}}return id}
  box(cx,cz,w,d,a,y0,y1,tag=0){const c=Math.cos(a),s=Math.sin(a),p=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([x,z])=>[cx+x*c+z*s,cz-x*s+z*c]);const r=[];for(let i=0;i<4;i++){const q=p[(i+1)%4];r.push(this.add(p[i][0],p[i][1],q[0],q[1],y0,y1,tag))}if(Math.min(w,d)>.05)this.bolge({k:0,cx,cz,w:w/2,d:d/2,c,s,y0,y1,id:r[0]},cx,cz,Math.hypot(w,d)/2);return r}
  // dolu bölgeler (kutu ya da bina tabanı): içine düşen dışarı alınır
  bolge(o,x,z,r){const C=this.C;for(let i=Math.floor((x-r)/C);i<=Math.floor((x+r)/C);i++)for(let j=Math.floor((z-r)/C);j<=Math.floor((z+r)/C);j++){const k=this.key(i,j);let a=this.B.get(k);if(!a)this.B.set(k,a=[]);a.push(o)}}
  bina(P,y1){let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of P){a=Math.min(a,p[0]);b=Math.max(b,p[0]);c=Math.min(c,p[1]);d=Math.max(d,p[1])}this.bolge({k:1,P,y0:-1,y1},(a+b)/2,(c+d)/2,Math.hypot(b-a,d-c)/2)}
  icinde(x,z,y0,y1,tur=3){const L=this.B.get(this.key(Math.floor(x/this.C),Math.floor(z/this.C)));if(L)for(const o of L){if(!(tur>>o.k&1)||o.y0>=y1||o.y1<=y0)continue;if(o.k){let t=false;const P=o.P;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>z)!==(P[j][1]>z)&&x<(P[j][0]-P[i][0])*(z-P[i][1])/(P[j][1]-P[i][1])+P[i][0])t=!t;if(t)return o}else if(this.s[o.id].on){const dx=x-o.cx,dz=z-o.cz;if(Math.abs(dx*o.c-dz*o.s)<o.w&&Math.abs(dx*o.s+dz*o.c)<o.d)return o}}return null}
  // kutunun içindeyse en yakın kenardan dışarı
  cikar(p,r,y0,y1){let n=0;for(let k=0;k<4;k++){const o=this.icinde(p.x,p.z,y0,y1,1);if(!o)break;n++;const dx=p.x-o.cx,dz=p.z-o.cz;let a=dx*o.c-dz*o.s,b=dx*o.s+dz*o.c;if(o.w-Math.abs(a)<o.d-Math.abs(b))a=(a<0?-1:1)*(o.w+r);else b=(b<0?-1:1)*(o.d+r);p.x=o.cx+a*o.c+b*o.s;p.z=o.cz-a*o.s+b*o.c}return n}
  // hızlı giderken duvarı atlamasın: küçük adımlarla it
  yuru(p,ox,oz,r,y0,y1){const dx=p.x-ox,dz=p.z-oz,n=Math.min(12,Math.max(1,Math.ceil(Math.hypot(dx,dz)/(r*.7))));let q={x:ox,z:oz},h=null;for(let i=0;i<n;i++){q.x+=dx/n;q.z+=dz/n;h=this.push(q,r,y0,y1)||h}p.x=q.x;p.z=q.z;return h}
  near(x,z,r,fn){const C=this.C,st=++this.st;for(let i=Math.floor((x-r)/C);i<=Math.floor((x+r)/C);i++)for(let j=Math.floor((z-r)/C);j<=Math.floor((z+r)/C);j++){const a=this.g.get(this.key(i,j));if(a)for(const id of a){if(this.mark[id]===st)continue;this.mark[id]=st;const s=this.s[id];if(s.on)fn(s)}}}
  // dairesel gövdeyi duvarlardan it
  push(p,r,y0,y1){let hit=null;for(let it=0;it<3;it++){let any=false;this.near(p.x,p.z,r+.1,s=>{if(s.y0>=y1||s.y1<=y0)return;const dx=s.x1-s.x0,dz=s.z1-s.z0,L=dx*dx+dz*dz;let t=((p.x-s.x0)*dx+(p.z-s.z0)*dz)/L;t=t<0?0:t>1?1:t;const ex=p.x-(s.x0+dx*t),ez=p.z-(s.z0+dz*t),d=Math.hypot(ex,ez);if(d<r&&d>1e-5){p.x+=ex/d*(r-d);p.z+=ez/d*(r-d);any=true;hit=s}});if(!any)break}return hit}
  // ışın: en yakın duvar mesafesi ve normali
  ray(ox,oy,oz,dx,dy,dz,max,out){const C=this.C,hl=Math.hypot(dx,dz);let best=max,bs=null;
    if(dy<-1e-4){const f=out&&out.floor!=null?out.floor:-.1;const t=(f-oy)/dy;if(t>0&&t<best&&!(yer(ox+dx*t,oz+dz*t)<-.02)){best=t;bs='floor'}{const h=yerIsin(ox,oy,oz,dx,dy,dz,best,f);if(h<best){best=h;bs='floor'}}}else if(oy<8){const h=yerIsin(ox,oy,oz,dx,dy,dz,best,-.1);if(h<best){best=h;bs='floor'}}
    if(hl>1e-5){const st=++this.st;let i=Math.floor(ox/C),j=Math.floor(oz/C);const si=dx>0?1:-1,sj=dz>0?1:-1;let tx=dx?((i+(dx>0?1:0))*C-ox)/dx:1e9,tz=dz?((j+(dz>0?1:0))*C-oz)/dz:1e9;const ddx=dx?C/Math.abs(dx):1e9,ddz=dz?C/Math.abs(dz):1e9;let t=0;
      while(t<=best){const a=this.g.get(this.key(i,j));if(a)for(const id of a){if(this.mark[id]===st)continue;this.mark[id]=st;const s=this.s[id];if(!s.on)continue;const ex=s.x1-s.x0,ez=s.z1-s.z0,den=dx*ez-dz*ex;if(Math.abs(den)<1e-9)continue;const wx=s.x0-ox,wz=s.z0-oz;const tt=(wx*ez-wz*ex)/den;if(tt<1e-3||tt>=best)continue;const u=(wx*dz-wz*dx)/den;if(u<0||u>1)continue;const y=oy+dy*tt-(s.tag>2?yer(ox+dx*tt,oz+dz*tt):0);if(y<s.y0||y>s.y1){continue}best=tt;bs=s}
        if(tx<tz){t=tx;tx+=ddx;i+=si}else{t=tz;tz+=ddz;j+=sj}}}
    {const k=this.kt;if(k&&Math.abs(dy)>1e-4){/* mekânın üst kat döşemesi */const t=(k.y-oy)/dy;if(t>.01&&t<best){const X=ox+dx*t-k.x,Z=oz+dz*t-k.z;if(Math.abs(X*k.c-Z*k.s)<k.w&&Math.abs(X*k.s+Z*k.c)<k.d){best=t;bs='floor'}}}}
    if(out){out.t=best;out.s=bs;if(bs&&bs!=='floor'){const ex=bs.x1-bs.x0,ez=bs.z1-bs.z0,l=Math.hypot(ex,ez);let nx=-ez/l,nz=ex/l;if(nx*dx+nz*dz>0){nx=-nx;nz=-nz}out.nx=nx;out.ny=0;out.nz=nz}else{out.nx=0;out.ny=1;out.nz=0}}
    return best}
  los(ax,ay,az,bx,by,bz){const dx=bx-ax,dy=by-ay,dz=bz-az,l=Math.hypot(dx,dy,dz);if(l<.01)return true;return this.ray(ax,ay,az,dx/l,dy/l,dz/l,l-.05,null)>=l-.06}
}
export const city={solid:new Solid(),tiles:[],D:null,ven:{},evler:[],props:{},roads:[]};
// ---- yol araması: zemin yüksekliği, en yakın yol
const RC=20;let rg=new Map(),yeniVar=0;const yeniK=new Set();
function buildRoads(D){
  D.r.forEach(([w,rk,ow,nm,p,W,ek],ri)=>{const pts=[];for(let i=0;i<p.length;i+=2)pts.push([p[i]/10,p[i+1]/10]);const r={w,rk,ow,nm,pts,W:W.map(v=>v/10),len:0,cum:[0],...ek};if(ek)yeniVar=1;for(let i=1;i<pts.length;i++){r.len+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);r.cum.push(r.len)}r.seg=pts.map((_,i)=>i?Object.assign(Object.create(r),{w:Math.min(r.W[i-1],r.W[i])}):null);city.roads.push(r);
    for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/8)+1,seen=new Set();for(let k=0;k<=n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n;for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++){const key=(Math.floor(x/RC)+di)*10000+Math.floor(z/RC)+dj;if(seen.has(key))continue;seen.add(key);let g=rg.get(key);if(!g)rg.set(key,g=[]);g.push([ri,i]);if(r.yn)yeniK.add(key)}}}});
}
export function nearRoad(x,z,minRk=-1,out={},tur=0){let bd=1e9;const g=rg.get(Math.floor(x/RC)*10000+Math.floor(z/RC));out.r=null;if(g)for(const [ri,i] of g){const r=city.roads[ri];if(r.rk<minRk||tur&&(tur===2)!==!!r.yn)continue;const a=r.pts[i-1],b=r.pts[i],dx=b[0]-a[0],dz=b[1]-a[1],L=dx*dx+dz*dz||1;let t=((x-a[0])*dx+(z-a[1])*dz)/L;t=t<0?0:t>1?1:t;const d=Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)-(r.W[i-1]+(r.W[i]-r.W[i-1])*t)/2;if(d<bd){bd=d;out.r=r.seg[i];out.i=i;out.t=t;const l=Math.sqrt(L);out.dx=dx/l;out.dz=dz/l;out.x=a[0]+dx*t;out.z=a[1]+dz*t}}out.d=bd;return out}
const _nr={};
export const eskiY=(x,z)=>{const d=nearRoad(x,z,-1,_nr,1).d;return d<-.1?-.10:d>.12?0:-.10*(.12-d)/.22};
export const groundY=(x,z)=>taban(x,z)+yuk(x,z),zemin=(x,z)=>taban(x,z)+yukK(x,z);
function taban(x,z){const y=eskiY(x,z);if(!yeniK.has(Math.floor(x/RC)*10000+Math.floor(z/RC)))return y;/* kestirmenin yola inen rampası */const d1=_nr.d;if(d1<-.1&&d1>-1&&nearRoad(x,z,-1,_nr,2).d<0&&_nr.r.ks)return d1>-.2?.04:.04-(-.2-d1)/.8*.14;if(y<-.02)return y;const o=DG.iskT;if(o&&x>o[0]&&x<o[1]&&z>o[2]&&z<o[3])return .35;return nearRoad(x,z,-1,_nr,2).d<0?.04:y}
function geo(o){const g=new THREE.BufferGeometry();for(const k in o.a)g.setAttribute(k,new THREE.BufferAttribute(o.a[k][0],o.a[k][1],o.a[k][2]||false));g.setIndex(o.i);g.computeBoundingSphere();return g}
export class Buf{constructor(){this.p=[];this.n=[];this.c=[];this.k=[];this.i=[];this.w=[];this.s=[];this.u=[]}get nv(){return this.p.length/3}
  quad(a,b,c,d,n,col,k){const o=this.nv;for(const v of [a,b,c,d]){this.p.push(v[0],v[1],v[2]);this.n.push(n[0],n[1],n[2]);this.c.push(col[0],col[1],col[2]);this.k.push(k[0],k[1],k[2],k[3])}this.i.push(o,o+1,o+2,o,o+2,o+3)}
  box(cx,cy,cz,w,h,d,ux,uz,col,k,faces=63){ // ux,uz: genişlik yönü; cy taban
    const px=uz,pz=-ux,P=(a,b,c)=>[cx+ux*a+px*c,cy+b,cz+uz*a+pz*c],W=w/2,E=d/2;
    if(faces&1)this.quad(P(-W,h,E),P(W,h,E),P(W,0,E),P(-W,0,E),[px,0,pz],col,k);if(faces&2)this.quad(P(W,h,-E),P(-W,h,-E),P(-W,0,-E),P(W,0,-E),[-px,0,-pz],col,k);
    if(faces&4)this.quad(P(W,h,E),P(W,h,-E),P(W,0,-E),P(W,0,E),[ux,0,uz],col,k);if(faces&8)this.quad(P(-W,h,-E),P(-W,h,E),P(-W,0,E),P(-W,0,-E),[-ux,0,-uz],col,k);
    if(faces&16)this.quad(P(-W,h,-E),P(W,h,-E),P(W,h,E),P(-W,h,E),[0,1,0],col,k);if(faces&32)this.quad(P(-W,0,E),P(W,0,E),P(W,0,-E),P(-W,0,-E),[0,-1,0],col,k)}
  *geoY(){const A=(a,n)=>{const f=new Float32Array(a.length);f.set(a);return[f,n]};const p=A(this.p,3);yield;const n=A(this.n,3);yield;const c=A(this.c,3);yield;const k=[new Uint8Array(this.k),4];yield;const i=this.nv>65535?new THREE.BufferAttribute(new Uint32Array(this.i),1):this.i;yield;return geo({a:{position:p,normal:n,color:c,_k:k},i})}
  geo(){return geo({a:{position:[new Float32Array(this.p),3],normal:[new Float32Array(this.n),3],color:[new Float32Array(this.c),3],_k:[new Uint8Array(this.k),4]},i:this.nv>65535?new THREE.BufferAttribute(new Uint32Array(this.i),1):this.i})}}
const mats={};
// Bina kütlesi: duvar + çatı. y0 taban, venue üst katları için
function building(W,Rf,b,pts,y0=0){
  const [k,lv,hip,sd,fl]=b,R=rnd(sd+pts.length*77+Math.round(pts[0][0]*3)),n=pts.length;let main=/2/.test(fl);if(k===4||k===1)main=false;
  const g0=b.mh?.45:y0>0?0:main?4.0:(R()<.45?3.0:.6);const H=k===1?7:k===4?6.5:g0+lv*3;const col=k===1?new THREE.Color('#d9d2c2'):k===4?new THREE.Color('#b9bcb8'):b.mh?MPAL[Math.floor(R()*MPAL.length)]:PAL[Math.floor(R()*PAL.length)];const par=hip?0:.7;
  for(let i=0;i<n;i++){const a=pts[i],c=pts[(i+1)%n],dx=c[0]-a[0],dz=c[1]-a[1],L=Math.hypot(dx,dz);if(L<.05)continue;const nx=dz/L,nz=-dx/L;const o=W.p.length/3,f=+fl[i]||0;
    // u ekseni: T=cross(up,N) yönü
    const tx=nz,tz=-nx,fwd=(dx*tx+dz*tz)>0;const A=fwd?a:c,B=fwd?c:a;
    for(const [q,u] of [[A,0],[B,L]])for(const y of [y0-.15,y0+H+par]){W.p.push(q[0],y,q[1]);W.n.push(nx,0,nz);W.c.push(col.r,col.g,col.b);W.w.push(u,y-y0,L,lv);W.s.push(b.mh?6:k,(k===4||k===1)?(f===3?3:0):f,sd,g0)}
    W.i.push(o,o+2,o+3,o,o+3,o+1);}
  // çatı
  const kir=[7,0,200,0],bet=[11,0,235,0],top=y0+H;
  if(hip&&k===0){let best=null;for(let i=0;i<n;i++){const a=pts[i],c=pts[(i+1)%n];const l=Math.hypot(c[0]-a[0],c[1]-a[1]);if(l<1)continue;const ux=(c[0]-a[0])/l,uz=(c[1]-a[1])/l;let m0=1e9,m1=-1e9,q0=1e9,q1=-1e9;for(const p of pts){const u=p[0]*ux+p[1]*uz,v=-p[0]*uz+p[1]*ux;m0=Math.min(m0,u);m1=Math.max(m1,u);q0=Math.min(q0,v);q1=Math.max(q1,v)}const ar=(m1-m0)*(q1-q0);if(!best||ar<best.ar-.01)best={ar,ux,uz,m0,m1,q0,q1}}
    let {ux,uz,m0,m1,q0,q1}=best;const e=.55;m0-=e;m1+=e;q0-=e;q1+=e;if(m1-m0<q1-q0){[ux,uz]=[-uz,ux];const t0=m0,t1=m1;m0=q0;m1=q1;q0=-t1;q1=-t0}
    const P=(u,v,y)=>[u*ux-v*uz,y,u*uz+v*ux],w=(q1-q0)/2,rh=w*.52,mid=(q0+q1)/2,yb=top-.02;const r0=m0+w,r1=m1-w;const c1=[1,1,1],sl=1/Math.hypot(1,.52);
    const A=P(m0,q0,yb),B=P(m1,q0,yb),C=P(m1,q1,yb),D=P(m0,q1,yb),E=P(Math.min(r0,(m0+m1)/2),mid,yb+rh),F=P(Math.max(r1,(m0+m1)/2),mid,yb+rh);
    const nv=(vx,vz)=>[(vx*ux-vz*uz)*.52*sl,sl,(vx*uz+vz*ux)*.52*sl];
    Rf.quad(D,C,F,E,nv(0,1),c1,kir);Rf.quad(B,A,E,F,nv(0,-1),c1,kir);Rf.quad(C,B,F,F,nv(1,0),c1,kir);Rf.quad(A,D,E,E,nv(-1,0),c1,kir);
    const wc=[.72,.69,.63],wk=[0,0,220,0];for(const [a,b,vx,vz] of [[D,C,0,1],[B,A,0,-1],[C,B,1,0],[A,D,-1,0]]){const a2=[a[0],a[1]-.16,a[2]],b2=[b[0],b[1]-.16,b[2]];Rf.quad(a2,b2,b,a,[(vx*ux-vz*uz),0,(vx*uz+vz*ux)],wc,wk)}
    const lo=q=>[q[0],q[1]-.16,q[2]];Rf.quad(lo(A),lo(B),lo(C),lo(D),[0,-1,0],wc,wk);
    if(R()<.7){const u=m0+w+R()*Math.max(.1,m1-m0-2*w),cc=P(u,mid+w*.35,yb+rh*.45);Rf.box(cc[0],cc[1],cc[2],.7,1.3,.5,ux,uz,[.62,.42,.34],[10,0,230,0])}
  }else{const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1])));const tr=THREE.ShapeUtils.triangulateShape(s.getPoints().slice(0,n),[]);const o=Rf.nv;for(const p of pts){Rf.p.push(p[0],top,p[1]);Rf.n.push(0,1,0);Rf.c.push(.62,.60,.57);Rf.k.push(...bet)}for(const t of tr){const a=pts[t[0]],b2=pts[t[1]],c=pts[t[2]];const cr=(b2[0]-a[0])*(c[1]-a[1])-(b2[1]-a[1])*(c[0]-a[0]);cr>0?Rf.i.push(o+t[0],o+t[2],o+t[1]):Rf.i.push(o+t[0],o+t[1],o+t[2])}
    // parapet iç yüz ve üst
    for(let i=0;i<n;i++){const a=pts[i],c=pts[(i+1)%n],dx=c[0]-a[0],dz=c[1]-a[1],L=Math.hypot(dx,dz);if(L<.3)continue;Rf.box((a[0]+c[0])/2-dz/L*.1,top,(a[1]+c[1])/2+dx/L*.1,L,par+.02,.2,dx/L,dz/L,[col.r*.9,col.g*.9,col.b*.9],[6,0,230,0],1|2|16)}
    if(k!==1&&R()<.8){let cx=0,cz=0;for(const p of pts){cx+=p[0]/n;cz+=p[1]/n}const a=R()*3;Rf.box(cx,top,cz,2.6,2.3,2.2,Math.cos(a),Math.sin(a),[col.r*.85,col.g*.85,col.b*.85],[6,0,230,0])}}
  return {H:y0+H,g0,col,R,main,k,lv}
}
function mosque(Rf,pts){let cx=0,cz=0,A=0;const n=pts.length;for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];cx+=a[0]/n;cz+=a[1]/n;A+=a[0]*b[1]-b[0]*a[1]}A=Math.abs(A/2);const r=Math.min(9,Math.sqrt(A)*.40);const sph=(y0,r,h,c,k,m=9)=>{const s=20;for(let i=0;i<m;i++)for(let j=0;j<s;j++){const f=(a,b)=>{const t=a/m*Math.PI/2,p=b/s*Math.PI*2;return [cx+Math.cos(t)*Math.cos(p)*r,y0+Math.sin(t)*h,cz+Math.cos(t)*Math.sin(p)*r]};const t=(i+.5)/m*Math.PI/2,p=(j+.5)/s*Math.PI*2;Rf.quad(f(i,j+1),f(i,j),f(i+1,j),f(i+1,j+1),[Math.cos(t)*Math.cos(p),Math.sin(t),Math.cos(t)*Math.sin(p)],c,k)}};
  const cyl=(x,z,y,r0,r1,h,c,k,s=14)=>{for(let j=0;j<s;j++){const p=j/s*Math.PI*2,q=(j+1)/s*Math.PI*2,m=(p+q)/2;Rf.quad([x+Math.cos(q)*r0,y,z+Math.sin(q)*r0],[x+Math.cos(p)*r0,y,z+Math.sin(p)*r0],[x+Math.cos(p)*r1,y+h,z+Math.sin(p)*r1],[x+Math.cos(q)*r1,y+h,z+Math.sin(q)*r1],[Math.cos(m),0,Math.sin(m)],c,k)}};
  const st=[.80,.77,.70],le=[.34,.39,.42];cyl(cx,cz,7,r*1.04,r*1.0,2.2,st,[6,0,220,0],20);sph(9.2,r,r*.78,le,[0,140,110,0]);cyl(cx,cz,9.2+r*.78,.12,.02,1.6,[.75,.6,.25],[0,220,80,0],6);
  if(A>90){const a=pts[0],l=Math.hypot(a[0]-cx,a[1]-cz),x=a[0]+(a[0]-cx)/l*1.2,z=a[1]+(a[1]-cz)/l*1.2;Rf.box(x,0,z,2.6,6,2.6,1,0,st,[6,0,220,0]);cyl(x,z,6,1.0,.86,15,st,[6,0,220,0]);cyl(x,z,21,1.5,1.5,.35,st,[6,0,220,0]);cyl(x,z,21.35,1.45,1.45,.9,st,[6,0,220,0]);cyl(x,z,22.2,.78,.74,3.6,st,[6,0,220,0]);cyl(x,z,25.8,.95,.02,5,le,[0,140,110,0]);city.solid.box(x,z,2.6,2.6,0,0,25)}}
export async function loadCity(R,tick){
  const [BR,D,GR,PR,VN,VI]=await Promise.all([loadGlb('bar'),fetch('data/city.json').then(r=>r.json()),loadGlb('ground'),loadGlb('props'),loadGlb('venues'),fetch('data/venues.json').then(r=>r.json()),yerYukle()]);tick&&tick();
  city.D=D;mahSet(D);G.ext.value.set(D.hx,D.hz);doguYol(D);sahilYol(D);buildRoads(D);ozelHazir(D,uclar(D));kenarBina(D);sahilHazir(D,sil);city.root=new THREE.Group();city.R=R;
  Object.assign(mats,{ground:worldMaterial({ground:true}),fac:facadeMaterial(),obj:worldMaterial(),car:worldMaterial({inst:true}),leaf:leafMaterial(),sign:new THREE.MeshStandardMaterial({map:TEX.sign,roughness:.5,emissiveMap:TEX.sign,emissive:'#ffffff',emissiveIntensity:.12}),glass:new THREE.MeshStandardMaterial({color:'#223038',roughness:.04,metalness:.2,transparent:true,opacity:.28,side:THREE.DoubleSide,envMapIntensity:1.6,depthWrite:false})});
  mats.obj.side=THREE.FrontSide;city.mats=mats;
  for(const m of PR.scene.children)city.props[m.name]={geo:m.geometry,sc:m.scale.x};
  const T=D.tile;for(let j=0;j<D.nz;j++)for(let i=0;i<D.nx;i++)city.tiles.push({i,j,cx:-D.hx+(i+.5)*T,cz:-D.hz+(j+.5)*T,g:new THREE.Group(),b:[],tr:[],la:[],ca:[],det:null,rd:[]});
  const at=(x,z)=>city.tiles[Math.min(D.nz-1,Math.max(0,Math.floor((z+D.hz)/T)))*D.nx+Math.min(D.nx-1,Math.max(0,Math.floor((x+D.hx)/T)))];city.at=at;
  for(const m of GR.scene.children.slice()){const [,i,j]=m.name.split('_').map(Number);const t=city.tiles[j*D.nx+i];m.material=mats.ground;if(SADE)m.renderOrder=2;m.receiveShadow=true;m.geometry.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(m.geometry.attributes.position.count*3).fill(0).map((_,i)=>i%3===1?1:0),3));m.updateMatrix();t.g.add(m)}
  for(const b of D.b){const f=b[5],pts=[];for(let i=0;i<f.length;i+=2)pts.push([f[i]/10,f[i+1]/10]);let cx=0,cz=0;for(const p of pts){cx+=p[0]/pts.length;cz+=p[1]/pts.length}b.pts=pts;at(cx,cz).b.push(b)}
  for(const v of D.ven){const I=VI[v.id];Object.assign(v,I);if(TEK.includes(v.id))v.upper=0;const M=new THREE.Matrix4().makeRotationY(v.a).setPosition(v.x,0,v.z);v.M=M;v.inv=M.clone().invert();v.W=(x,z,y=0)=>new THREE.Vector3(x,y,z).applyMatrix4(M);city.ven[v.id]=v}
  await Promise.all(D.ven.map(async v=>{const VS=v.id==='bar'?BR:VN,m=VS.scene.getObjectByName(v.id),t=await new THREE.TextureLoader().loadAsync(`data/lm_${v.id}.jpg`);t.flipY=false;t.channel=1;t.anisotropy=4;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;const g=new THREE.Group();g.position.set(v.x,0,v.z);g.rotation.y=v.a;m.material=worldMaterial({lm:t});m.castShadow=m.receiveShadow=true;g.add(m);const c=VS.scene.getObjectByName(v.id+'_cam');if(c){c.material=mats.glass;g.add(c)}v.g=g;at(v.x,v.z).g.add(g);(at(v.x,v.z).vg??=[]).push({v,g});tick&&tick();
    for(const [x,z,w,d,y0,y1,a] of v.col){const p=v.W(x,z);city.solid.box(p.x,p.z,w,d,v.a+a,y0,y1,1)}
    const hw=v.w/2-.02,hd=v.d/2-.02;if(v.upper){const q=[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]].map(([x,z])=>{const p=v.W(x,z);return[p.x,p.z]});at(v.x,v.z).b.push(Object.assign([0,v.upper,0,300+v.sign*13,'0121',[]],{pts:q,y0:v.uh,ven:v}))}
    // tabela
    if(CEP[v.id]){g.add(cephe(v,city.solid));return}
    const sg=new THREE.Mesh(signGeo(v.sign,Math.min(v.w*.62,7),Math.min(v.w*.155,1.7)),mats.sign);const p=v.roll?v.roll[0]:0;sg.position.set(v.upper?0:3,v.uh?v.uh-.75:v.id==='depo'?5.0:4.5,v.d/2+.07);if(v.id==='kahve'||v.id==='us')sg.position.y=3.12,sg.scale.setScalar(.62);if(v.id==='kumar')sg.position.y=3.35;if(v.id==='bar')sg.position.y=3.05,sg.scale.setScalar(.66);if(v.id==='ofis')sg.position.y=3.3,sg.scale.setScalar(.8);g.add(sg)}));
  for(const [nm,arr] of [['tr',D.trees],['la',D.lamps],['ca',D.cars]]){const p=arr[0];for(let i=0;i<p.length/2;i++){const x=p[i*2]/10,z=p[i*2+1]/10;at(x,z)[nm].push([x,z,arr[1][i]/100,arr[2]?arr[2][i]:0])}}
  // kütleler
  for(const t of city.tiles){const W={p:[],n:[],c:[],w:[],s:[],i:[]},Rf=new Buf();
    for(const b of t.b){if(b.ozel){b.inf={H:15,k:4,g0:0,lv:4};continue}const inf=building(W,Rf,b,b.pts,b.y0||0);b.inf=inf;if(b[0]===1)mosque(Rf,b.pts);if(!b.ven&&!b.dis){const n=b.pts.length;for(let i=0;i<n;i++){const a=b.pts[i],c=b.pts[(i+1)%n];city.solid.add(a[0],a[1],c[0],c[1],-1,inf.H+.7,2)}city.solid.bina(b.pts,inf.H+.7)}}
    if(W.p.length){const g=geo({a:{position:[new Float32Array(W.p),3],normal:[new Float32Array(W.n),3],color:[new Float32Array(W.c),3],aW:[new Float32Array(W.w),4],aS:[new Float32Array(W.s),4]},i:new THREE.BufferAttribute(W.p.length/3>65535?new Uint32Array(W.i):new Uint16Array(W.i),1)});const m=new THREE.Mesh(g,mats.fac);m.castShadow=m.receiveShadow=true;t.g.add(m)}
    if(Rf.nv){const m=new THREE.Mesh(Rf.geo(),mats.obj);m.castShadow=m.receiveShadow=true;t.g.add(m)}
    // araç ve lamba çarpışması
    for(const c of t.ca)c.id=city.solid.box(c[0],c[1],1.72,4.25,c[2],-.1,c[3]%4===3?1.8:1.35,3);
    for(const c of t.tr)city.solid.box(c[0],c[1],.26,.26,0,0,2.4,4);for(const c of t.la)c.ids=city.solid.box(c[0],c[1],.18,.18,0,0,4,4);
    t.g.visible=false;city.root.add(t.g);t.g.updateMatrixWorld(true)}
  kenarKur(city,mats,Buf);ozelKur(city,mats,Buf);doguKur(city,mats,Buf,nearRoad,eskiY);araziKur(city,mats,Buf,nearRoad,eskiY,THREE);sanayiKur(city,mats,Buf);santiyeKur(city,mats,Buf);galeriKur(city,mats,Buf);semtKur(city,mats,Buf);sahilKur(city,mats,Buf,()=>worldMaterial({deniz:1}),DG.su&&DG.su.material.normalMap);
  marks();treeGeo();yerAc();yerHepsi(city.root,THREE);bolme();return city;
}
// örgüyü kare hücrelere böler, köşe verisini kopyalar
export function dilim(g,b){const ix=g.index.array,p=g.attributes.position.array,H=new Map();for(let i=0;i<ix.length;i+=3){const a=ix[i]*3,k=Math.floor(p[a]/b)*4096+Math.floor(p[a+2]/b);let L=H.get(k);if(!L)H.set(k,L=[]);L.push(ix[i],ix[i+1],ix[i+2])}const O=[];for(const L of H.values()){const no=new Map(),I=new Array(L.length);for(let i=0;i<L.length;i++){let v=no.get(L[i]);if(v===undefined)no.set(L[i],v=no.size);I[i]=v}const q=new THREE.BufferGeometry();for(const n in g.attributes){const A=g.attributes[n],s=A.itemSize,d=new A.array.constructor(no.size*s);for(const[a,c]of no)for(let e=0;e<s;e++)d[c*s+e]=A.array[a*s+e];q.setAttribute(n,new THREE.BufferAttribute(d,s,A.normalized))}q.setIndex(I);q.computeBoundingSphere();O.push(q)}return O}
// haritaya yayılan tek parça örgüler 130 m karelere bölünür; görünmeyen kareler çizilmez
function bolme(){const K=new Set(city.tiles.map(t=>t.g)),U=city.uzk=[],is=[];for(const k of city.root.children)if(!K.has(k))k.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh)is.push(o)});
  for(const o of is){const g=o.geometry;g.boundingSphere||g.computeBoundingSphere();const ek=(m,B)=>{const c=B.center.clone().applyMatrix4(m.matrixWorld);U.push({m,x:c.x,z:c.z,r:B.radius})};o.updateMatrixWorld(true);if(g.boundingSphere.radius<110||!g.index||g.index.count<1500||Array.isArray(o.material)||o.children.length){if(g.boundingSphere.radius<400)ek(o,g.boundingSphere);continue}
    const ix=g.index.array,p=g.attributes.position,e=o.matrixWorld.elements,H=new Map();for(let i=0;i<ix.length;i+=3){const a=ix[i],x=p.getX(a),y=p.getY(a),z=p.getZ(a),X=e[0]*x+e[4]*y+e[8]*z+e[12],Z=e[2]*x+e[6]*y+e[10]*z+e[14],k=Math.floor(X/130)*4096+Math.floor(Z/130);let L=H.get(k);if(!L)H.set(k,L=[]);L.push(ix[i],ix[i+1],ix[i+2])}
    const ust=o.parent;for(const L of H.values()){const no=new Map(),I=new Array(L.length);for(let i=0;i<L.length;i++){let v=no.get(L[i]);if(v===undefined)no.set(L[i],v=no.size);I[i]=v}const q=new THREE.BufferGeometry();for(const n in g.attributes){const A=g.attributes[n],s=A.itemSize,d=new A.array.constructor(no.size*s);for(const[a,b]of no)for(let c=0;c<s;c++)d[b*s+c]=A.array[a*s+c];q.setAttribute(n,new THREE.BufferAttribute(d,s,A.normalized))}q.setIndex(I);q.computeBoundingSphere();const m=o.clone(false);m.geometry=q;m.matrixAutoUpdate=false;m.matrix.copy(o.matrix);ust.add(m);m.updateMatrixWorld(true);ek(m,q.boundingSphere)}ust.remove(o);g.dispose()}}
function signGeo(i,w,h){const g=new THREE.PlaneGeometry(w,h);const u=(i%4)/4,v=1-(Math.floor(i/4)+1)/8,a=g.attributes.uv;for(let k=0;k<4;k++)a.setXY(k,u+a.getX(k)/4,v+a.getY(k)/8);return g}
// yol çizgileri, yaya geçidi
const at0=(r,s)=>{let i=1;while(i<r.cum.length-1&&r.cum[i]<s)i++;const a=r.pts[i-1],b=r.pts[i],l=r.cum[i]-r.cum[i-1]||1,t=(s-r.cum[i-1])/l;return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,(b[0]-a[0])/l,(b[1]-a[1])/l,r.W[i-1]+(r.W[i]-r.W[i-1])*t]};
function marks(){const by=new Map();const add=(x,z)=>{const t=city.at(x,z);let b=by.get(t);if(!b)by.set(t,b=new Buf());return b};const C=[.80,.80,.76],K=[0,0,190,0];
  for(const r of city.roads){if(r.yn||r.rk<1||r.len<22||r.w<6)continue;const at=s=>{let i=1;while(i<r.cum.length-1&&r.cum[i]<s)i++;const a=r.pts[i-1],b=r.pts[i],l=r.cum[i]-r.cum[i-1]||1,t=(s-r.cum[i-1])/l;return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,(b[0]-a[0])/l,(b[1]-a[1])/l,r.W[i-1]+(r.W[i]-r.W[i-1])*t]};
    const strip=(s,l,o,w)=>{const p=at(s),q=at(s+l),y=-.088;const A=(P,d)=>[P[0]-P[3]*(o+d),y,P[1]+P[2]*(o+d)];add(p[0],p[1]).quad(A(p,w/2),A(q,w/2),A(q,-w/2),A(p,-w/2),[0,1,0],C,K)};
    const edge=(s,l,k)=>{const p=at(s),q=at(s+l),y=-.088,A=(P,d)=>{const o=k*(P[4]/2-.35)+d;return[P[0]-P[3]*o,y,P[1]+P[2]*o]};add(p[0],p[1]).quad(A(p,.06),A(q,.06),A(q,-.06),A(p,-.06),[0,1,0],C,K)};
    for(let s=9;s<r.len-12;s+=r.rk>2?9:6.5)strip(s,r.rk>2?4:2.6,0,.13);if(r.rk>1)for(let s=8;s<r.len-10;s+=4)for(const o of[-1,1])edge(s,4.02,o);
    if(r.rk===2||r.rk===1&&r.len>40)for(const s0 of [7,r.len-9.5]){const w=Math.min(at(s0)[4],at(s0+2.4)[4]);for(let o=-w/2+.6;o<w/2-.4;o+=1.0)strip(s0,2.4,o,.5)}}
  const RR=rnd(77);for(const r of city.roads){if(r.yn||r.rk>2||r.len<30||r.w<5)continue;for(let s=6+RR()*24;s<r.len-6;s+=26+RR()*34){const p=at0(r,s),o=(RR()-.5)*(p[4]-3),x=p[0]-p[3]*o,z=p[1]+p[2]*o,b=add(x,z),y=-.0905,k=RR();
    if(k<.55){const n=16,q=.33;for(const[r0,r1,c,h]of[[0,q,[.19,.185,.18],0],[q,q+.09,[.30,.295,.28],-.0008]])for(let i=0;i<n;i++){const a=i/n*6.2832,e=(i+1)/n*6.2832,P=(g,j)=>[x+Math.cos(j)*g,y+h,z+Math.sin(j)*g];b.quad(P(r0,a),P(r0,e),P(r1,e),P(r1,a),[0,1,0],c,r0?[11,0,230,0]:[0,150,130,0])}
      for(let i=-3;i<=3;i++){const w=Math.sqrt(.09-(i*.08)**2);b.box(x+p[2]*i*.08,y,z+p[3]*i*.08,w*2,.004,.022,-p[3],p[2],[.26,.25,.24],[0,170,110,0],16)}}
}
    if(r.rk<1)for(let s=14;s<r.len-8;s+=38){const p=at0(r,s),o=p[4]/2-.34,x=p[0]-p[3]*o,z=p[1]+p[2]*o,b=add(x,z);b.box(x,-.098,z,.62,.007,.34,p[2],p[3],[.16,.155,.15],[0,150,150,0],16);for(let i=-4;i<=4;i++)b.box(x+p[2]*i*.066,-.092,z+p[3]*i*.066,.026,.003,.27,p[2],p[3],[.03,.03,.03],[0,0,230,0],16)}}
  for(const [t,b] of by){const m=new THREE.Mesh(b.geo(),mats.obj);m.receiveShadow=true;t.g.add(m);m.updateMatrixWorld()}}
let leafG;
function treeGeo(){const R=rnd(5),p=[],n=[],u=[],ix=[],ao=[];const cs=[[0,3.55,0,1.30],[.85,3.05,.35,.92],[-.75,3.15,.55,.98],[.1,2.95,-.9,.92],[.25,4.5,.1,.92],[-.55,4.05,-.45,.80],[.75,3.9,-.5,.72]];
  for(const [cx,cy,cz,r] of cs)for(let i=0;i<17;i++){const a=R()*6.28,e=Math.acos(2*R()-1),q=r*(.50+.52*Math.sqrt(R())),x=Math.sin(e)*Math.cos(a),y=Math.cos(e),z=Math.sin(e)*Math.sin(a);const c=[cx+x*q,cy+y*q*.8,cz+z*q];const s=.40+.24*R();const N=new THREE.Vector3(x+(R()-.5)*1.1,y+(R()-.5)*1.1,z+(R()-.5)*1.1).normalize();const T=new THREE.Vector3(R()-.5,R()-.5,R()-.5).cross(N).normalize(),B=N.clone().cross(T);const o=p.length/3;const od=Math.hypot(c[0],(c[1]-3.6)*.9,c[2])/1.75;for(const [a1,b1] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const P=[c[0]+(T.x*a1+B.x*b1)*s,c[1]+(T.y*a1+B.y*b1)*s,c[2]+(T.z*a1+B.z*b1)*s];p.push(...P);const nn=new THREE.Vector3(P[0]+x*.8,P[1]-3.2+y*.8,P[2]+z*.8).normalize();n.push(nn.x,nn.y*.8+.25,nn.z);u.push((a1+1)/2,(b1+1)/2);ao.push(Math.min(1,Math.max(.08,(od-.12)*1.05)*(.62+.38*Math.min(1,Math.max(0,(P[1]-2.1)/2.4)))))}ix.push(o,o+1,o+2,o,o+2,o+3)}
  leafG=geo({a:{position:[new Float32Array(p),3],normal:[new Float32Array(n),3],uv:[new Float32Array(u),2],aAo:[new Float32Array(ao),1]},i:ix})}
const M=new THREE.Matrix4(),q=new THREE.Quaternion(),UP=new THREE.Vector3(0,1,0),ps=new THREE.Vector3(),sc=new THREE.Vector3();
function inst(name,list,mat,f,shadow=true){const P=typeof name==='string'?city.props[name]:{geo:name,sc:1};const m=new THREE.InstancedMesh(P.geo,mat,list.length);list.forEach((e,i)=>{f(e,i);sc.multiplyScalar(P.sc);m.setMatrixAt(i,M.compose(ps,q,sc))});m.castShadow=shadow;m.receiveShadow=true;m.computeBoundingSphere();return m}
// yakındaki karolar için ağaç, lamba, araç, balkon, klima, çanak, tabela
function* detail(t){const g=new THREE.Group();t.det=g;g.userData.det=1;yield;
  if(t.tr.length){const f=e=>{q.setFromAxisAngle(UP,e[0]*7%6.28);const k=e[2]*[1,1.18,.86][e[3]];sc.set(k,k*[1,1.25,.9][e[3]],k);ps.set(e[0],-.02,e[1])};const l=inst(leafG,t.tr,mats.leaf,f);const c=new THREE.Color();t.tr.forEach((e,i)=>l.setColorAt(i,c.setHSL([.22,.27,.17][e[3]]+((e[0]*13)%1)*.03,.35,.62+((e[1]*7)%1)*.2)));const tk=inst('trunk',t.tr,mats.obj,f);l.userData.far=tk.userData.far=1;g.add(l,tk)}
  yield;if(t.la.length){const m=inst('lamp',t.la,mats.obj,e=>{q.setFromAxisAngle(UP,e[2]+Math.PI/2);sc.setScalar(e.kir?0:1);ps.set(e[0],0,e[1])});m.userData.la=1;g.add(m)}
  const K=['sedan','hatch','sedan','van','hatch','sedan','taksi','hatch','sedan'];const by={};for(const c of t.ca)(by[K[c[3]%9]]??=[]).push(c);
  for(const k in by){const m=inst(k,by[k],mats.car,e=>{q.setFromAxisAngle(UP,e[2]);sc.set(1,1,1);ps.set(e[0],-.10,e[1])});const a=new Float32Array(by[k].length*3);by[k].forEach((e,i)=>{const c=k==='taksi'?new THREE.Color('#e2a400'):CARP[Math.floor(Math.abs(e[0]*3.7+e[1]*1.3))%9];c.toArray(a,i*3)});m.geometry=m.geometry.clone();m.geometry.setAttribute('aPaint',new THREE.InstancedBufferAttribute(a,3));g.add(m)}
  yield;/* karo dörde bölünür: görünmeyen çeyrek ne ekrana ne gölgeye çizilir */const BQ=[0,1,2,3].map(()=>[new Buf(),new Buf()]),S=[];
  for(const b of t.b){const I=b.inf;yield;const[B,RL]=BQ[(b.pts[0][0]>t.cx?1:0)+(b.pts[0][1]>t.cz?2:0)];if(!I||I.k===1||I.k===4||b.mh||b.dis)continue;const y0=b.y0||0,R=rnd(b[3]+99),n=b.pts.length,bal=R()<.78&&I.k===0,solid=R()<.5,cc=I.col,cb=[cc.r*.86,cc.g*.86,cc.b*.86];const fr=x=>x-Math.floor(x),sd=b[3];
    for(let i=0;i<n;i++){const f=+b[4][i];const a=b.pts[i],c=b.pts[(i+1)%n];let dx=c[0]-a[0],dz=c[1]-a[1];const L=Math.hypot(dx,dz);if(L<2.4||f===3)continue;const nx=dz/L,nz=-dx/L,tx=nz,tz=-nx,fw=(dx*tx+dz*tz)>0,A=fw?a:c;
      const cols=Math.max(1,Math.floor((L-1)/(2.5+fr(sd*.31)*.9))),cw=L/cols;const pat=Math.floor(R()*3);
      for(let ci=0;ci<cols;ci++){const u=(ci+.5)*cw,px=A[0]+tx*u,pz=A[1]+tz*u;const isB=bal&&(f===1||f===2)&&(ci+pat)%3===0&&cw>2;
        for(let k=0;k<I.lv;k++){const y=y0+I.g0+k*3;if(y<2.3&&isB)continue;
          if(isB){const w=cw*.92,d=1.15,ox=px+nx*d/2,oz=pz+nz*d/2;B.box(ox,y-.14,oz,w,.16,d,tx,tz,[.74,.72,.67],[6,0,225,0]);
            if(solid){B.box(px+nx*(d-.05),y+.02,pz+nz*(d-.05),w,.92,.09,tx,tz,cb,[6,0,225,0]);for(const s of[-1,1])B.box(px+tx*s*(w/2-.05)+nx*d/2,y+.02,pz+tz*s*(w/2-.05)+nz*d/2,.09,.92,d,tx,tz,cb,[6,0,225,0])}
            else{const rc=[.13,.13,.14],rk=[0,120,120,0];B.box(px+nx*(d-.04),y+.90,pz+nz*(d-.04),w,.05,.05,tx,tz,rc,rk);for(const s of[-1,1])B.box(px+tx*s*(w/2-.03)+nx*d/2,y+.90,pz+tz*s*(w/2-.03)+nz*d/2,.05,.05,d,tx,tz,rc,rk);/* parmaklıklar tek yüzde, boşlukları gölgelendirici keser */RL.box(px+nx*(d-.04),y+.02,pz+nz*(d-.04),w,.88,.02,tx,tz,rc,[0,120,120,3],3)}
            if(R()<.22){for(let e=0;e<4;e++){const o=(e/4-.38)*w*.9,h=.45+R()*.4;B.box(px+nx*(d+.05)+tx*o,y+.92-h,pz+nz*(d+.05)+tz*o,.34,h,.02,tx,tz,[[.8,.8,.8],[.55,.15,.15],[.2,.3,.5],[.75,.65,.4]][Math.floor(R()*4)],[0,0,240,0])}}
          }else if(R()<.13){const s=R()<.5?1:-1,ox=px+tx*s*(cw*.5-.05),oz=pz+tz*s*(cw*.5-.05);B.box(ox+nx*.2,y+.55,oz+nz*.2,.80,.56,.32,tx,tz,[.80,.80,.77],[0,20,150,0]);B.box(ox+nx*.365,y+.61,oz+nz*.365,.42,.42,.01,tx,tz,[.12,.12,.13],[0,0,180,0],1)}
          if(R()<.05&&!HAF){const ox=px+tx*cw*.45+nx*.45,oz=pz+tz*cw*.45+nz*.45,yy=y+1.6;for(let e=0;e<8;e++){const a1=e/8*6.28,a2=(e+1)/8*6.28,P=(r,an,d2)=>[ox+tx*Math.cos(an)*r+nx*d2,yy+Math.sin(an)*r+d2*.4,oz+tz*Math.cos(an)*r+nz*d2];B.quad(P(.03,a1,-.1),P(.40,a1,.02),P(.40,a2,.02),P(.03,a2,-.1),[nx*.9,.3,nz*.9],[.78,.78,.76],[0,60,120,0]);B.quad(P(.03,a2,-.1),P(.40,a2,.02),P(.40,a1,.02),P(.03,a1,-.1),[-nx,0,-nz],[.5,.5,.5],[0,60,120,0])}B.box(ox-nx*.25,yy-.1,oz-nz*.25,.04,.04,.45,tx,tz,[.3,.3,.3],[0,100,150,0])}
        }}
      if(f===2&&I.g0>3.2&&!b.ven&&L>2.6){const m1=Math.max(1,Math.floor(L/4.2)),bw=L/m1;for(let e=0;e<m1;e++){const u=(e+.5)*bw,px=A[0]+tx*u+nx*.09,pz=A[1]+tz*u+nz*.09,h=.82,w=bw-.3;B.box(px-nx*.04,I.g0-.92,pz-nz*.04,w+.08,h+.08,.16,tx,tz,[.12,.12,.13],[0,60,140,0]);S.push([px+nx*.05,I.g0-.88+h/2,pz+nz*.05,Math.atan2(nx,nz),w,h,Math.floor(R()*24)+(R()<.06?6:0)]);
        if(R()<.4){const ac=[[.62,.12,.12],[.10,.32,.22],[.14,.22,.42],[.75,.62,.35]][Math.floor(R()*4)];const y=I.g0-1.0,Q=(o,d,yy)=>[px+tx*o+nx*d,yy,pz+tz*o+nz*d],W=w/2;const ns=SADE?3:Math.max(3,Math.floor(w/.5));for(let z=0;z<ns;z++){const o0=-W+w*z/ns,o1=-W+w*(z+1)/ns,cl=z%2?ac:[.82,.80,.75];B.quad(Q(o0,1.25,y-.5),Q(o1,1.25,y-.5),Q(o1,.05,y),Q(o0,.05,y),[nx*.35,.93,nz*.35],cl,[0,0,235,0]);B.quad(Q(o1,1.25,y-.5),Q(o0,1.25,y-.5),Q(o0,.05,y-.02),Q(o1,.05,y-.02),[-nx*.35,-.93,-nz*.35],cl.map(v=>v*.6),[0,0,235,0]);B.quad(Q(o0,1.25,y-.68),Q(o1,1.25,y-.68),Q(o1,1.25,y-.5),Q(o0,1.25,y-.5),[nx,0,nz],cl,[0,0,235,0])}}}}
      if(f===1&&I.g0>2.5&&L>4&&y0===0){const px=A[0]+tx*L/2,pz=A[1]+tz*L/2;B.box(px+nx*.6,2.45,pz+nz*.6,2.2,.14,1.2,tx,tz,[.7,.68,.64],[6,0,220,0]);B.box(px+nx*.35,0,pz+nz*.35,1.9,.14,.7,tx,tz,[.6,.58,.54],[9,0,180,0])}
    }}
  const BE=new Buf();if(t.b.some(b=>b.mh))yield* evler(BE,t,city);yield;
  if(BE.nv){const o=yield* BE.geoY();yield;for(const q of dilim(o,38)){const m=new THREE.Mesh(q,mats.obj);m.castShadow=m.receiveShadow=true;g.add(m);yield}o.dispose()}
  for(const[B,RL]of BQ){if(B.nv){const m=new THREE.Mesh(yield* B.geoY(),mats.obj);m.castShadow=m.receiveShadow=true;g.add(m)}if(RL.nv){const m=new THREE.Mesh(RL.geo(),mats.obj);m.receiveShadow=true;g.add(m)}yield}
  if(S.length){const gs=S.map(([x,y,z,a,w,h,i])=>signGeo(i,w,h).rotateY(a).translate(x,y,z));const m=new THREE.Mesh(mergeGeometries(gs),mats.sign);g.add(m)}
  yield;for(const o of g.children.slice()){if(o.isInstancedMesh)yerOrnek(o,THREE,o.material===mats.car);else if(yerGiydir(o,THREE))yield}
  g.traverse(o=>{o.matrixAutoUpdate=false;o.updateMatrix()});t.g.add(g);g.updateMatrixWorld(true)}
let acc=0,is=null; // ayrıntılar kareleri takmasın diye parça parça kurulur
const bitir=t=>{const i=detail(t);while(!i.next().done);};
export function streamCity(x,z,dt,far=650,near=210,force=false){acc+=dt;if(is){if(is.t.det!==is.g0&&is.g0)is=null;else{const t0=performance.now();let d;do{d=is.i.next().done;is.g0=is.t.det}while(!d&&(force||performance.now()-t0<1.6));if(d)is=null}}if(acc<.2&&!force)return;acc=0;let todo=null,td=1e9;const H=city.D.tile/2;
  for(const t of city.tiles){const d=Math.hypot(Math.max(0,Math.abs(x-t.cx)-H),Math.max(0,Math.abs(z-t.cz)-H));t.g.visible=d<far;if(t.vg)for(const o of t.vg){const v=Math.hypot(x-o.v.x,z-o.v.z)<(SADE?95:150);if(o.g.visible!==v)o.g.visible=v}if(d<near){if(!t.det){if(force)bitir(t);else if(d<td){td=d;todo=t}}else t.det.visible=true}else if(t.det){t.det.visible=false;if(d>near+260){t.det.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.isMesh&&!o.isInstancedMesh)o.geometry.dispose()});t.g.remove(t.det);t.det=null}}}
  if(city.uzk)for(const o of city.uzk){const v=Math.hypot(x-o.x,z-o.z)-o.r<far+15;if(o.v!==v){o.v=v;if(v){if(o.gz){o.m.visible=true;o.gz=0}}else if(o.m.visible){o.m.visible=false;o.gz=1}}}
  if(todo&&!is){is={t:todo,i:detail(todo),g0:null};is.i.next();is.g0=todo.det}}
export {mats};
