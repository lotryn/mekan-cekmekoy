// Türkçe konuşmalar: cümleler data/ses.json'da, sesleri kişi başına data/v_*.mp3'te durur. Yazı her zaman altyazı olarak kalır.
import {KUMT,g,P,ev,insideVen} from './game.js';import {ctx,busOf,konumla} from './audio.js';import {city} from './city.js';import {EC,ECS} from './ece.js';import {T} from './trafik.js';import {SK} from './sakin.js';import {US} from './tamir.js';import {barKisi} from './bar.js';
const R=Math.random,D=(p,x=P.x,z=P.z)=>Math.hypot(p.x-x,p.z-z);let M=null,yk=0;const dosya={},hz=new Map(),kn={};
const nor=t=>String(t).replace(/\*[^*]*\*\s*/g,'').replace(/\s+/g,' ').trim();
async function yukle(){if(yk)return;yk=1;try{const r=await fetch('data/ses.json');if(!r.ok)return;const j=await r.json();const m={};for(const k in j.t)j.t[k].forEach((t,i)=>{const n=nor(t);if(n)m[n]??=[k,i]});M={v:j.v,m,t:j.t}}catch(e){}}
const cek=k=>dosya[k]??=fetch('data/v_'+k+'.mp3').then(r=>r.ok?r.arrayBuffer():null).catch(()=>{delete dosya[k];return null});
async function coz(k,i){const a=k+'.'+i;if(hz.has(a)){const b=hz.get(a);hz.delete(a);hz.set(a,b);return b}const q=M.v[k]&&M.v[k][i],b=q&&await cek(k);if(!b||!ctx())return null;try{const s=await ctx().decodeAudioData(b.slice(q[0],q[0]+q[1]));hz.set(a,s);if(hz.size>36)hz.delete(hz.keys().next().value);return s}catch(e){return null}}
// k: kişi, i: cümle, o: {p: yer (işlev olabilir), tel, mega, g, kanal, sonra}
let sira=0;export async function soyle(k,i,o={}){if(!M||!ctx()||!g.on)return 0;const kan=o.kanal||k,no=++sira;if(o.sonra&&kn[kan]&&kn[kan].bit>ctx().currentTime){const b=(kn[kan].bit-ctx().currentTime+.25)*1000;setTimeout(()=>soyle(k,i,{...o,sonra:0}),b);return 0}
  if(kn[kan]&&kn[kan].s&&!o.sonra){try{kn[kan].v.gain.setTargetAtTime(0,ctx().currentTime,.03);kn[kan].s.stop(ctx().currentTime+.12)}catch(e){}}const n=kn[kan]={no,bit:ctx().currentTime+1.2};const b=await coz(k,i);if(!b||kn[kan]!==n)return 0;
  const C=ctx(),s=C.createBufferSource(),v=C.createGain();s.buffer=b;v.gain.value=o.g??1;let u=v;s.connect(v);
  if(o.tel||o.mega){const a=C.createBiquadFilter(),c=C.createBiquadFilter();a.type='highpass';a.frequency.value=o.mega?480:420;c.type='lowpass';c.frequency.value=o.mega?3600:3100;const w=C.createWaveShaper(),L=new Float32Array(257),h=o.mega?5:2.2;for(let q=0;q<257;q++)L[q]=Math.tanh((q/128-1)*h)/Math.tanh(h);w.curve=L;u.connect(a);a.connect(w);w.connect(c);u=c}
  n.s=s;n.v=v;n.k=konumla(u,busOf('ses'),o.mega?26:4.5);n.p=o.p;n.max=o.mega?230:o.max||48;yer(n);s.start();n.bit=C.currentTime+b.duration;s.onended=()=>{if(kn[kan]===n)n.s=null;n.k.bit()};return b.duration}
const yer=n=>{const p=typeof n.p==='function'?n.p():n.p;n.k.yer(p||null,n.max)};
export const kes=k=>{const n=kn[k];if(n&&n.s)try{n.v.gain.setTargetAtTime(0,ctx().currentTime,.05);n.s.stop(ctx().currentTime+.2)}catch(e){}};
export const konusuyor=k=>!!(kn[k]&&kn[k].s);
// yazıdan sese: ekrana çıkan cümlenin kaydı varsa çalar
const ilaYer=()=>{const E=ECS.ila;return E.a&&E.a.group.visible&&D(E)<45?{x:E.x,y:1.5,z:E.z}:null};
export function yaziSes(t,o={}){if(!M)return;const y=M.m[nor(t)]||M.m[nor(String(t).replace(/^[A-ZÇĞİÖŞÜ][\wçğıöşüÇĞİÖŞÜ ]{2,18}: /,''))];if(!y)return;const[k,i]=y;if(k==='avukat'&&i===0){soyle(k,R()<.7?1:2,{tel:1,kanal:'tel'});soyle(k,0,{tel:1,kanal:'tel',sonra:1});return}
  if(k==='ila'){const p=ilaYer();soyle(k,i,p&&!o.tel?{p:ilaYer}:{tel:1});if(p)ev('ses',k+'.'+i);return}
  const p=o.p||kisiYer(k);soyle(k,i,p?{p}:{tel:k==='cemal'||k==='kadir'?1:0});if(p)ev('ses',k+'.'+i)}
const kisiYer=k=>{const bp=barKisi(k);if(bp)return bp;if(k==='cemal')return US.p&&D(US.p)<14?{x:US.p.x,y:1.6,z:US.p.z}:null;const lk={komsu:1,abi:2,klarnet:3,abla:4}[k];if(lk){let b=null,bd=9;for(const p of T.peds.values())if(p.lk===lk&&!p.dead){const d=D(p);if(d<bd){bd=d;b=p}}return b?()=>({x:b.x,y:1.6,z:b.z}):null}return null};
// arkadaşın konuştuğu kişi senin tarafında da duyulur
export function sesEv(r,a){if(!M||typeof a!=='string')return;const m=/^([a-zA-Z0-9]{2,8})\.(\d{1,3})$/.exec(a);if(!m||!M.v[m[1]]||!M.v[m[1]][+m[2]])return;if(Math.hypot(r.x-P.x,r.z-P.z)>30)return;soyle(m[1],+m[2],{p:kisiYer(m[1])||(()=>({x:r.x,y:1.5,z:r.z})),g:.9})}
// ---- mekândan Kadir: iş anlatır, dönünce karşılar
export function gorevSes(ty,i,m){const n=ty===0?(m??99):ty===3?9+i:ty===1?13:14;if(n<20)setTimeout(()=>soyle('kadir',n,{tel:1,kanal:'tel',sonra:1}),900)}
export function gorevSon(ok,ogr){if(ogr&&ok){soyle('cemal',5,{tel:1,kanal:'tel'});return}setTimeout(()=>soyle('kadir',ok?15+Math.floor(R()*3):18+Math.floor(R()*2),{tel:1,kanal:'tel'}),700)}
export const cekiciSes=k=>soyle('cemal',k?4:3,{tel:1,kanal:'tel',g:.9});
// ---- çatışma, polis, sokak
const GR={gor:[0,4],ates:[4,3],sarj:[7,2],vur:[9,2],arka:[11,2],kayip:[13,2]};let son=-9,ps=-9,sv=-9,y0=0,k0=0,sk0=0,bn=0,nrm=0;
const adam=(n,k,o)=>{const q=GR[k];soyle('a'+(1+n.id%3),q[0]+Math.floor(R()*q[1]),{p:()=>({x:n.x,y:1.6,z:n.z}),max:62,kanal:'adam'+n.id%2,...o});son=g.time};
export function stepSes(dt){if(!yk&&ctx())yukle();if(!M)return;for(const k in kn){const n=kn[k];if(n.s&&n.p)yer(n)}const t=g.time;let yakin=null,yd=60;
  for(const n of g.npcs.values()){const d=D(n);const b=n.type==='boss';if(n.team===1&&!KUMT(n)){if(d<58&&!n.veh){const bos=t-son;
        if(b){if(n.st&&!n.dead&&t-bn>(n.sb?9+R()*5:0)){soyle('baba',n.sb?1+(n.sb-1)%5:0,{p:()=>({x:n.x,y:1.6,z:n.z}),max:70});n.sb=(n.sb||0)+1;bn=t}}
        else if(n.dead&&!n.s_d){for(const m of g.npcs.values())if(m!==n&&m.team===1&&!m.dead&&m.type!=='boss'&&bos>1.6&&R()<.4&&Math.hypot(m.x-n.x,m.z-n.z)<16){adam(m,'arka');break}}
        else if(!n.dead){if(n.st&&!n.s_s&&bos>.9)adam(n,'gor');else if(!n.st&&n.s_s&&bos>4)adam(n,'kayip');else if(n.hp<(n.s_h??n.hp)-.5&&bos>1.4&&R()<.38)adam(n,'vur');else if(!!n.rf!==!!n.s_r&&n.s_s!==undefined&&bos>2.2&&R()<.5)adam(n,'sarj');else if(n.st&&n.shot!==n.s_a&&bos>5+R()*5&&R()<.3)adam(n,'ates')}}}
    else if(n.team===2){if(!n.dead&&d<yd){yd=d;yakin=n}}
    else if(n.team===0&&d<40){if(n.s_s===undefined&&!n.dead)soyle('dost',0,{p:()=>({x:n.x,y:1.6,z:n.z})});else if(n.dead&&!n.s_d)soyle('dost',4,{p:{x:n.x,y:1,z:n.z}});else if(n.st&&!n.s_s&&R()<.6)soyle('dost',1+Math.floor(R()*2),{p:()=>({x:n.x,y:1.6,z:n.z})})}
    n.s_s=n.st?1:0;n.s_d=n.dead;n.s_h=n.hp;n.s_r=n.rf;n.s_a=n.shot}
  // polis: yakındaki memur bağırır, araç megafondan seslenir
  {const s=g.stars,K=g.kac?1:0;let ar=null,ad=150;for(const c of T.cars.values())if(c.pol&&!c.gone&&!c.out){const d=D(c);if(d<ad){ad=d;ar=c}}const mg=(i)=>{const c=ar,n=yakin;if(!c&&!n)return;ps=t;soyle('polis',i,c?{p:()=>({x:c.x,y:1.6,z:c.z}),mega:1,kanal:'polis',g:.8}:{p:()=>({x:n.x,y:1.6,z:n.z}),max:75,kanal:'polis'})};
    if(s>y0&&s>=4)mg(9);else if(K&&!k0&&s&&t-ps>3)mg(8);else if(!K&&k0&&s)mg(6);else if(s&&!K&&t-ps>9+R()*7)mg(P.inCar&&ar?3+Math.floor(R()*2):yakin&&yd<45?[0,1,2,5][Math.floor(R()*4)]:R()<.5?7:0);y0=s;k0=K}
  // sokaktakiler
  if(t-sv>2.6)for(const p of T.peds.values()){if(p.dead||p.lk)continue;const f=p.st===2||p.st===3?1:0;if(f&&!p.s_f&&D(p)<26){const ar=P.inCar&&Math.abs(P.car?P.car.v:0)>3;const kd=p.id%6===4;soyle(kd?'sivK':'sivE',p.st===3?(kd?3:2):ar&&D(p)<7?(kd?2:3):Math.floor(R()*2),{p:()=>({x:p.x,y:1.6,z:p.z}),kanal:'siv'});sv=t;p.s_f=1;break}p.s_f=f}
  if(SK.sev>0&&!sk0){let b=null,bd=60;for(const p of T.peds.values())if(p.lk===2&&!p.dead){const d=D(p);if(d<bd){bd=d;b=p}}soyle('abi',4+Math.floor(R()*2),b?{p:()=>({x:b.x,y:1.6,z:b.z}),max:80}:{g:.5})}sk0=SK.sev>0?1:0}
let cz=-99,cd=9;export function cemalYakin(ilk){const y=()=>({x:US.x,y:1.6,z:US.z});const d=D(US),gir=d<4&&cd>=4;cd=d;if(!gir||g.time-cz<60)return;cz=g.time;soyle('cemal',ilk?1:g.M?2:6,{p:y})}
export const cemalBitti=()=>{if(US.h&&D(US)<30){cz=g.time;soyle('cemal',0,{p:()=>({x:US.x,y:1.6,z:US.z})})}};
export function nerminSes(i,p){if(g.time-nrm<14)return;nrm=g.time;soyle('nermin',i,p?{p}:{})}
