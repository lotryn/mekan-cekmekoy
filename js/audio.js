// Ses: konumlu efektler, döngüler
export const vol={master:.8,sfx:1,music:.45,amb:.6,ses:1};
let C=null,out,bus={},lis={x:0,y:0,z:0,rx:1,rz:0},B={};
const N=['p1','p2','r1','r2','sg','far','mout','min','slide','shell','empty','st0','st1','st2','st3','flesh','wall','ric','case','hit','kill','hurt','ui','cash','boom','door','siren','eng','skid','crash','amb','club','tema','korna','eng2','vites','cam','teneke','cakmak','koz','cizir','yelle','roman','yagmur','gok','zar','tas','tel','mars','awp','kur'];
export function initAudio(){if(C){C.resume();return}try{C=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  const cp=C.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=5;out=C.createGain();out.connect(cp);cp.connect(C.destination);for(const k of['sfx','music','amb','ses']){bus[k]=C.createGain();bus[k].connect(out)}applyVol();for(const[n,f]of pend)(wait[n]??=[]).push(f);
  for(const n of N)fetch(`data/s_${n}.mp3`).then(r=>r.arrayBuffer()).then(a=>C.decodeAudioData(a)).then(b=>{B[n]=b;(wait[n]||[]).forEach(f=>f());delete wait[n]}).catch(()=>{})}
const wait={},pend=[];
export function applyVol(){if(!C)return;out.gain.value=vol.master;for(const k in bus)bus[k].gain.value=vol[k]}
export function listener(p,yaw){lis.x=p.x;lis.y=p.y;lis.z=p.z;lis.rx=-Math.cos(yaw);lis.rz=Math.sin(yaw)}
export function play(n,{g=1,r=1,p=null,ref=8,max=140,d=0}={}){if(!C||!B[n])return;let pan=0,lp=0;if(p){const dx=p.x-lis.x,dz=p.z-lis.z,dy=(p.y||1)-lis.y,l=Math.hypot(dx,dy,dz);if(l>max)return;g*=ref/(ref+Math.max(0,l-1.5));pan=l>.5?(dx*lis.rx+dz*lis.rz)/l*.8:0;lp=l;d+=l/343}
  const s=C.createBufferSource(),v=C.createGain();s.buffer=B[n];s.playbackRate.value=r*(.97+Math.random()*.06);v.gain.value=g;let e=v;if(lp>14){const f=C.createBiquadFilter();f.type='lowpass';f.frequency.value=Math.max(500,14000/(1+lp*.09));v.connect(f);e=f}const q=C.createStereoPanner();q.pan.value=pan;e.connect(q);q.connect(bus.sfx);s.connect(v);s.start(C.currentTime+d);return s}
export class Loop{constructor(n,b='sfx',g=0,sync=false){this.n=n;this.b=b;this.g=g;const go=()=>{if(this.dead)return;this.s=C.createBufferSource();this.s.buffer=B[n];this.s.loop=true;this.v=C.createGain();this.v.gain.value=this.g;this.f=C.createBiquadFilter();this.f.type='lowpass';this.f.frequency.value=this.fq||20000;this.s.connect(this.v);this.v.connect(this.f);this.f.connect(bus[b]);this.s.start(0,sync?(Date.now()/1000)%B[n].duration:0);if(this.r)this.s.playbackRate.value=this.r};if(!C){pend.push([n,go]);return}if(B[n])go();else(wait[n]??=[]).push(go)}
  set(g,r,fq){this.g=g;this.fq=fq||20000;if(this.v){this.v.gain.setTargetAtTime(g,C.currentTime,.08);this.f.frequency.setTargetAtTime(this.fq,C.currentTime,.1)}if(r){this.r=r;if(this.s)this.s.playbackRate.setTargetAtTime(r,C.currentTime,.05)}}
  stop(){this.dead=true;try{this.s&&this.s.stop()}catch(e){}}}
// hareket eden konuşma: uzaklık, yön ve duvar arkası boğukluğu sürekli güncellenir
export function konumla(k,b,ref){const v=C.createGain(),f=C.createBiquadFilter(),q=C.createStereoPanner();f.type='lowpass';f.frequency.value=20000;k.connect(f);f.connect(v);v.connect(q);q.connect(b);let i=1;return{yer(p,max){let g=1,a=0,h=20000;if(p){const dx=p.x-lis.x,dz=p.z-lis.z,dy=(p.y||1)-lis.y,l=Math.hypot(dx,dy,dz);g=l>max?0:ref/(ref+Math.max(0,l-1.4))*(1-Math.max(0,l/max-.75)*3.2);g=Math.max(0,g);a=l>.6?(dx*lis.rx+dz*lis.rz)/l*.75:0;h=Math.max(700,20000/(1+Math.max(0,l-6)*.09))}const t=C.currentTime;if(i){v.gain.value=g;q.pan.value=a;f.frequency.value=h;i=0}else{v.gain.setTargetAtTime(g,t,.08);q.pan.setTargetAtTime(a,t,.08);f.frequency.setTargetAtTime(h,t,.1)}},bit(){try{q.disconnect()}catch(e){}}}}
export const ctx=()=>C,busOf=k=>bus[k];
export const ready=()=>!!C;
