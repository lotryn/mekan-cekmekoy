// Sürüş: kayma açılı lastik modeli, vites, çarpma; direksiyondaki eller; yol ağı
import {lasEtki} from './lastik.js';import * as THREE from 'three';
import {city,groundY,nearRoad,zemin} from './city.js';import {kasisY,yukVar} from './arazi.js';import {betonMu} from './sanayi.js';
import {CARS,info} from './arac.js';
import {clamp,lerp,ss,damp} from './chars.js';
const PI=Math.PI,TOP=[.22,.40,.60,.82,1.06];
export function carState(c){Object.assign(c,{v:c.v||0,vy:0,r:0,st:0,g:0,rpm:900,sh:0,thr:0,brk:0,slip:0,ax:0,az:0,hb:0,hp:c.hp??CARS[c.k].can})}
// Tutunan sürüş: teker gösterdiği yere gider, yalnız el freniyle kayar.
// I: {fwd,back,left,right,jump(el freni),sx(analog)}
// ---- yokuş, uçuş, kasis. Döner: 'duvar' (dik yüze çarptı), {in:iniş hızı,sur:havada kalma}, {kas:hız}
export function zipla(c,dt,x0,z0){const g1=zemin(c.x,c.z);if(c.gp==null||Math.hypot(c.x-(c.gx??c.x),c.z-(c.gz??c.z))>4){c.gp=g1;c.uv=0;c.hav=0}c.gx=c.x;c.gz=c.z;const V=Math.abs(c.v);
  if(c.hav){c.hv-=13*dt;c.hy+=c.hv*dt;c.ht+=dt;if(c.hy<=g1){if(g1-c.hy>.75&&c.gp<g1-.5){c.x=x0;c.z=z0;c.v*=-.25;c.hav=0;c.gp=zemin(x0,z0);c.uv=0;return'duvar'}const e={in:-c.hv+Math.max(0,(g1-c.gp)/dt>12?0:(g1-c.gp)/dt),sur:c.ht};c.hav=0;c.uv=0;c.gp=g1;return e}c.gp=g1;return null}
  if(g1-c.gp>.42&&V*dt<.9){c.x=x0;c.z=z0;c.v*=-.25;c.vy=0;return'duvar'}
  const pr=c.gp+(c.uv-13*dt)*dt;if(pr>g1+.035&&V>6){c.hav=1;c.hy=pr;c.hv=c.uv-13*dt;c.ht=0;c.gp=g1;return null}
  c.uv=damp(c.uv,clamp((g1-c.gp)/Math.max(dt,.001),-9,9),22,dt);if(V>1)c.v-=clamp(c.uv/Math.max(V,3),-.3,.3)*5.6*dt*Math.sign(c.v);c.gp=g1;
  c.kk=Math.max(0,(c.kk||0)-dt);if(!c.kk&&V>3.2&&yukVar(c.x,c.z)){const s=Math.sin(c.yaw)*Math.sign(c.v)*1.25,k=Math.cos(c.yaw)*Math.sign(c.v)*1.25;if(kasisY(c.x+s,c.z+k)>.03){c.kk=.55;return{kas:V}}}return null}
export function driveCar(c,dt,I){const D=CARS[c.k],o=c.C.o,L=2.5,nt=c.nit?1:0,hs=D.hiz*(1+.05*o.m)*(1+.20*nt),pw=D.guc*(1+.13*o.m)*(1+.85*nt)*(c.hp<=0?0:c.hp<D.can*.3?.65:1),f=c.pt&&!(I.back&&c.v>.6)?0:(I.fwd?1:0)-(I.back?1:0),V0=Math.abs(c.v),off=nearRoad(c.x,c.z).d>.6&&!betonMu(c.x,c.z),lz=lasEtki(c);c.kay=Math.max(0,(c.kay||0)-dt);
  c.thr=damp(c.thr,f>0&&c.v>-.6?1:f<0&&c.v<.6?-1:0,14,dt);c.brk=(f<0&&c.v>.6)||(f>0&&c.v<-.6)?1:0;c.hb=I.jump?1:0;
  const tg=I.sx!=null?I.sx:((I.left?1:0)-(I.right?1:0));const tm=D.tam?1:0;c.st=damp(c.st,tg,(tg?(tg*c.st<0?16:7.5):13)*(1+.35*tm),dt);c.vs=c.st*lerp(1,.38,ss(4,26,V0));
  // hız
  if(c.brk&&c.v>.6)c.du=.28;else if(f>=0)c.du=0;const old=c.v,top=(off?hs*(tm?.88:.7):hs)*(lz?lz.hiz:1);let ac=0;if(c.brk)ac=-Math.sign(c.v)*(17+2.6*(o.fn|0)+(D.mas<1?1:0)+3*tm)*(off?.72:1)*(lz?.8:1);else if(f>0)ac=pw*Math.max(0,1-Math.pow(Math.max(0,c.v)/top,1.7))*(c.sh>.12?.75:1)-(c.v>top?3:0);else if(f<0){/* durunca kısa bir an bekler, sonra geri gider */if(c.v<=.6&&c.v>-.3&&c.du>0){c.du-=dt;ac=-c.v/Math.max(dt,.001)}else ac=-5.2*(1-ss(5,7.5,-c.v))}else ac=-Math.sign(c.v)*Math.min(V0/Math.max(dt,.001),1.6+V0*.05);
  if(I.jump)ac-=Math.sign(c.v)*Math.min(V0/Math.max(dt,.001),5.5);if(lz){if(c.v>top)ac-=5.5;ac-=Math.sign(c.v)*Math.min(V0/Math.max(dt,.001)*.5,.7*lz.n)}const nv=c.v+ac*dt;c.v=(c.brk||I.jump)&&nv*c.v<0?0:nv;
  // dönüş: düşük hızda teker açısı, yüksek hızda sabit yan ivme
  const lat=(12.2*D.tut+.5*o.b+(D.tam?.10*(o.kn+o.ot)+.25*o.cg:0))*(off?(tm?.92:.72):1)*(lz?lz.tut:1),rk=c.v*Math.tan(c.st*.60)/L,lim=lat/Math.max(V0,1.5)*Math.max(.12,Math.abs(c.st));const hb=(c.hb||c.kay>0)&&V0>4?1:0;c.gr=damp(c.gr??1,hb?0:lz&&lz.sur?1-.24*lz.sur:1,hb?9:3.4,dt);const rt=clamp(rk,-lim,lim)*(1+.75*(1-c.gr))+(lz&&V0>1?lz.cek*(.10+.05*Math.sin((c.x+c.z)*1.7))*ss(1,9,V0)*(c.v<0?-1:1):0);c.r=damp(c.r,rt,lerp(5,11+5*tm,c.gr),dt);
  // gövde döner, hız yönü tutunmayla arkadan gelir
  const wx=Math.sin(c.yaw)*c.v+Math.cos(c.yaw)*c.vy,wz=Math.cos(c.yaw)*c.v-Math.sin(c.yaw)*c.vy;c.yaw+=c.r*dt;const s=Math.sin(c.yaw),k=Math.cos(c.yaw);let v=wx*s+wz*k,y=wx*k-wz*s;const y1=y*Math.exp(-dt*lerp(1.5,off?(tm?19:11):19+8*tm,c.gr*c.gr));v=(v<0?-1:1)*Math.sqrt(v*v+Math.max(0,y*y-y1*y1)*(c.gr>.6?.9:.45));c.v=v;c.vy=y1;c.x+=(s*c.v+k*c.vy)*dt;c.z+=(k*c.v-s*c.vy)*dt;
  // vites ve devir (ses ve gösterge)
  c.sh=Math.max(0,c.sh-dt);if(c.v<1&&f<0&&!c.brk)c.g=-1;else{if(c.g<0)c.g=0;if(c.sh<=0){if(c.v>hs*TOP[c.g]*.93&&c.g<4&&c.thr>.1){c.g++;c.sh=.3}else if(c.g>0&&c.v<hs*TOP[c.g-1]*.64){c.g--;c.sh=.18}}}
  const gt=c.g<0?8:hs*TOP[c.g];c.rpm=damp(c.rpm,Math.max(900+Math.min(1.08,Math.abs(c.v)/gt)*5700,V0<4&&c.thr>.2?3000:900),c.sh>0?7:14,dt);if(c.pt)c.rpm=0;
  c.slip=damp(c.slip||0,V0>3&&Math.abs(c.vy)>1.5?clamp((Math.abs(c.vy)-1.1)/4.5+hb*.25,0,1.1):c.brk&&V0>14&&(o.fn|0)<3?.46:0,11,dt);c.ax=damp(c.ax,clamp(c.r*c.v,-9,9)*.8,7,dt);c.az=damp(c.az,clamp((c.v-old)/Math.max(dt,.001),-9,9)*.75,7,dt)}
// duvar ve park etmiş araç çarpması → [şiddet]
export function hitWorld(c,w=.82,ps=null){let bump=0;const L=info(c.k).L-.75;const fx=Math.sin(c.yaw),fz=Math.cos(c.yaw);for(const k of[L,0,-L]){const p={x:c.x+fx*k,z:c.z+fz*k},ox=p.x,oz=p.z;if(city.solid.push(p,w,.25,1.2))bump=Math.max(bump,bounce(c,p.x-ox,p.z-oz,k))}return bump}
export function bounce(c,dx,dz,k,e=.22){const l=Math.hypot(dx,dz);if(l<1e-5)return 0;c.x+=dx;c.z+=dz;const nx=dx/l,nz=dz/l,fx=Math.sin(c.yaw),fz=Math.cos(c.yaw);let wx=fx*c.v+fz*(c.vy||0),wz=fz*c.v-fx*(c.vy||0);const vn=wx*nx+wz*nz;if(vn<0){wx-=nx*vn*(1+e);wz-=nz*vn*(1+e);const t=1-Math.min(.25,-vn*.012);c.v=(wx*fx+wz*fz)*t;c.vy=(wx*fz-wz*fx)*t;c.r=(c.r||0)+clamp((nx*fz-nz*fx)*k*-vn*.10,-1.6,1.6)}return Math.max(0,-vn)}
// iki aracın birbirine çarpması: üçer daire
export function hitCars(a,b){const La=(a.k?info(a.k).L:1.0)-.75,Lb=(b.k?info(b.k).L:1.0)-.75,ra=a.k?.82:.42,rb=b.k?.82:.42;const D=Math.hypot(a.x-b.x,a.z-b.z);if(D>La+Lb+ra+rb+.2)return 0;let m=0;for(const i of[La,0,-La])for(const j of[Lb,0,-Lb]){const ax=a.x+Math.sin(a.yaw)*i,az=a.z+Math.cos(a.yaw)*i,bx=b.x+Math.sin(b.yaw)*j,bz=b.z+Math.cos(b.yaw)*j;let dx=ax-bx,dz=az-bz,d=Math.hypot(dx,dz)||.01;if(d<ra+rb){const p=(ra+rb-d);dx/=d;dz/=d;const va=[Math.sin(a.yaw)*a.v,Math.cos(a.yaw)*a.v],vb=[Math.sin(b.yaw)*b.v,Math.cos(b.yaw)*b.v];const rv=(va[0]-vb[0])*dx+(va[1]-vb[1])*dz;m=Math.max(m,-rv);push2(a,dx*p*.5,dz*p*.5,i,rv);push2(b,-dx*p*.5,-dz*p*.5,j,rv)}}return m}
function push2(c,dx,dz,k,rv){c.x+=dx;c.z+=dz;if(rv>=0)return;const l=Math.hypot(dx,dz)||1,nx=dx/l,nz=dz/l,fx=Math.sin(c.yaw),fz=Math.cos(c.yaw),J=-rv*.36;c.v+=(nx*fx+nz*fz)*J;c.vy=(c.vy||0)+(nx*fz-nz*fx)*J;c.r=clamp((c.r||0)+(nx*fz-nz*fx)*k*J*.12,-2.2,2.2)}
// ---- yol ağı
export const net2={N:[],near:null};let grid=null;
export function buildRoads(){const N=net2.N=[],K=net2.K=new Map();const nd=(x,z)=>{const k=Math.round(x*2)+','+Math.round(z*2);let i=K.get(k);if(i==null){i=N.length;K.set(k,i);N.push({x,z,e:[]})}return i};
  for(const r of city.roads){if(r.w<4.2||r.pist)continue;for(let i=1;i<r.pts.length;i++){const a=nd(...r.pts[i-1]),b=nd(...r.pts[i]);if(a===b)continue;const l=Math.hypot(N[a].x-N[b].x,N[a].z-N[b].z);N[a].e.push([b,l,r.seg[i]]);if(!r.ow)N[b].e.push([a,l,r.seg[i]])}}
  // ucu başka yolun üstünde biten sokaklar: ağda birleştir
  {const say=N.map(()=>new Set());N.forEach((n,i)=>{for(const[j]of n.e){say[i].add(j);say[j].add(i)}});const SG=[],G=new Map();for(const r of city.roads){if(r.w<4.2||r.pist)continue;for(let i=1;i<r.pts.length;i++){const a=nd(...r.pts[i-1]),b=nd(...r.pts[i]);if(a===b)continue;const q={a,b,r,s:r.seg[i]};const A=N[a],B=N[b];for(let x=Math.floor((Math.min(A.x,B.x)-8)/40);x<=Math.floor((Math.max(A.x,B.x)+8)/40);x++)for(let z=Math.floor((Math.min(A.z,B.z)-8)/40);z<=Math.floor((Math.max(A.z,B.z)+8)/40);z++){const k=x*10000+z;(G.get(k)||G.set(k,[]).get(k)).push(q)}}}
    N.forEach((n,i)=>{if(say[i].size!==1)return;const u=[...say[i]][0];let b=null,bd=9;for(const q of G.get(Math.floor(n.x/40)*10000+Math.floor(n.z/40))||[]){if(q.a===i||q.b===i||q.a===u||q.b===u)continue;const A=N[q.a],B=N[q.b],dx=B.x-A.x,dz=B.z-A.z,L=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((n.x-A.x)*dx+(n.z-A.z)*dz)/L)),d=Math.hypot(n.x-A.x-dx*t,n.z-A.z-dz*t);if(d<q.s.w/2+1.6&&d<bd){bd=d;b=q}}if(!b)return;const D=k=>Math.hypot(N[k].x-n.x,N[k].z-n.z)||.1,gr=(x,y)=>{if(x!==y&&!N[x].e.some(e=>e[0]===y))N[x].e.push([y,D(x===i?y:x),b.s])};const cik=n.e.length>0,gir=N[u].e.some(e=>e[0]===i);if(gir||cik){if(gir){gr(i,b.b);if(!b.r.ow)gr(i,b.a)}if(cik){gr(b.a,i);if(!b.r.ow)gr(b.b,i)}}})}
  const f=N.map((_,i)=>i),F=x=>{while(f[x]!==x)x=f[x]=f[f[x]];return x};N.forEach((n,i)=>{for(const[j]of n.e)f[F(i)]=F(j)});const cn={};N.forEach((n,i)=>{const r=F(i);cn[r]=(cn[r]||0)+1});const mx=+Object.keys(cn).sort((a,b)=>cn[b]-cn[a])[0];
  for(const n of N)n.t=[];N.forEach((n,i)=>{for(const[j,l,r]of n.e)if(!N[j].e.some(e=>e[0]===i))N[j].t.push([i,l,r])});
  grid=new Map();N.forEach((n,i)=>{if(F(i)!==mx)return;n.ok=1;const k=Math.floor(n.x/40)*10000+Math.floor(n.z/40);(grid.get(k)||grid.set(k,[]).get(k)).push(i)})}
export function nearNode(x,z,ok){let b=-1,bd=1e9;const X=Math.floor(x/40),Z=Math.floor(z/40);for(let r=0;r<5&&(b<0||r<2);r++)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){if(Math.max(Math.abs(i),Math.abs(j))!==r)continue;const a=grid.get((X+i)*10000+Z+j);if(a)for(const q of a){const n=net2.N[q];if(!n.e.length||(ok&&!ok(n)))continue;const d=Math.hypot(n.x-x,n.z-z);if(d<bd){bd=d;b=q}}}return b}
// ters: tek yön kuralına uymaz (kovalayanlar, polis, yayalar)
export function route(a,b,max=5000,ters=0){const N=net2.N;if(a<0||b<0)return null;const G=new Map([[a,0]]),P=new Map(),Q=[[0,a]],T=N[b];let it=0;while(Q.length&&it++<max){let bi=0;for(let i=1;i<Q.length;i++)if(Q[i][0]<Q[bi][0])bi=i;const[,u]=Q[bi];Q[bi]=Q[Q.length-1];Q.pop();if(u===b){net2.len=G.get(u);const p=[];let c=b;while(c!=null){p.push(c);c=P.get(c)}return p.reverse()}const gu=G.get(u);for(const[v,l]of ters&&N[u].t.length?[...N[u].e,...N[u].t]:N[u].e){const g=gu+l;if(g<(G.get(v)??1e9)){G.set(v,g);P.set(v,u);Q.push([g+Math.hypot(N[v].x-T.x,N[v].z-T.z),v])}}}return null}

// bulunduğu yol parçasının iki ucu
export function segEnds(x,z){const q=nearRoad(x,z);if(!q.r)return null;const k=p=>net2.K.get(Math.round(p[0]*2)+','+Math.round(p[1]*2)),a=k(q.r.pts[q.i-1]),b=k(q.r.pts[q.i]);if(a==null||b==null||a===b||!net2.N[a].ok)return null;return[a,b,q.r.ow]}
// araçtan hedefe: ilk parça üstünde durduğu yol, son parça hedefin yolu
export function plan(x,z,yaw,tx,tz,ters=1){const A=segEnds(x,z),B=segEnds(tx,tz),N=net2.N;if(!A||!B)return null;const D=(i,px,pz)=>Math.hypot(N[i].x-px,N[i].z-pz);if((A[0]===B[0]&&A[1]===B[1])||(A[0]===B[1]&&A[1]===B[0])){const f=(tx-x)*(N[A[1]].x-N[A[0]].x)+(tz-z)*(N[A[1]].z-N[A[0]].z)>0;return f?[A[0],A[1]]:[A[1],A[0]]}
  let b=null,bc=1e9;for(const[f,t]of[[A[0],A[1]],[A[1],A[0]]])for(const[g,h]of[[B[0],B[1]],[B[1],B[0]]]){const bk=Math.cos(Math.atan2(N[t].x-x,N[t].z-z)-yaw)<-.2?14:0;if(D(t,x,z)+D(g,tx,tz)>bc)continue;const p=t===g?(net2.len=0,[t]):route(t,g,2600,ters);if(!p)continue;const c=net2.len+D(t,x,z)+D(g,tx,tz)+bk;if(c<bc){bc=c;b=[f,...p,h];if(p[p.length-2]===h)b.pop();if(p[1]===f)bc+=20}}return b}
