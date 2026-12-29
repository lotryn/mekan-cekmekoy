// Lastikler: kurşun ya da çivi yer, patlar; araba çeker, kayar, jantın üstünde kıvılcım saçar. Stepne ile değişir.
import {g,P,SV,saveGame,ev} from './game.js';import {net} from './net.js';import {play,Loop} from './audio.js';import {info} from './arac.js';import {CARS} from './tasit.js';import {T} from './trafik.js';
const R=Math.random,PI=Math.PI;
export const say=m=>(m&1)+(m>>1&1)+(m>>2&1)+(m>>3&1),YAN=[1,-1,1,-1],AD=['sol ön','sağ ön','sol arka','sağ arka'];
export const tekerYeri=(c,i)=>{const I=info(c.k),x=YAN[i]*(I.w-.1),z=i<2?I.zf:I.zr,s=Math.sin(c.yaw),k=Math.cos(c.yaw);return{x:c.x+x*k+z*s,y:(c.y||0)+.28,z:c.z-x*s+z*k}};
// patlat: araba kimdeyse onun bilgisayarında çalışır
export function patlat(c,i,ses=1){if(!c||c.t||c.wr||c.gone)return false;const b=1<<i;if((c.lt||0)&b)return false;c.lt=(c.lt||0)|b;const v=Math.abs(c.v||0),k=Math.min(1,v/14);if(v>3){c.r=(c.r||0)+YAN[i]*(i<2?.60:.42)*k*(.8+R()*.5);c.vy=(c.vy||0)+(i>1?-YAN[i]*3.6*k:YAN[i]*.8*k);c.v*=.93;c.kay=(i>1?1.7:.8)*(.5+k)}if(ses)patlaFx(c,i);if(c===P.car){P.shk=Math.min(.9,(P.shk||0)+.55);if(g.time-(g.lasT||-9)>1.2)g.ui.note('Lastik patladı: '+AD[i]+'. Yavaşla, direksiyonu bırakma','bad');g.lasT=g.time;if(!g.lasN){g.lasN=1;setTimeout(()=>g.ui.note(SV.stp?'Dur, arabadan in, tekerin yanında E ile stepneyi tak':'Stepnen yok. Oto Sanayi\'de Lastikçi Rıza değiştirir'),2600)}}return true}
export function patlaFx(c,i){const p=tekerYeri(c,i);play('p2',{p,g:1,r:.55,ref:14});play('teneke',{p,g:.35,r:1.7});for(let j=0;j<16;j++)g.fx.p(p.x,p.y,p.z,(R()-.5)*5,R()*2.6,(R()-.5)*5,.07,.5+R()*.6,.60,.59,.56,.5,.5+R()*.6,0,.4,3);for(let j=0;j<7;j++)g.fx.p(p.x,p.y,p.z,(R()-.5)*7,1+R()*3.5,(R()-.5)*7,.04,.03,.03,.03,.03,1,.7+R()*.5,0,9,.6)}
// kurşun: kendi arabam, arkadaşın arabası, trafikteki araba
export function lastikVur(c,i,who){if((c.lt||0)>>i&1)return false;if(c.ai){if(g.host)patlat(c,i);else{P.hq.push([++P.hseq,100000+c.id,1,6+i]);if(P.hq.length>18)P.hq.shift();patlaFx(c,i);c.lt=(c.lt||0)|1<<i}}else if(c===P.car)patlat(c,i);else if(c.pr){ev('lst',c.pr,i);patlaFx(c,i)}else patlat(c,i);return true}
// yapay zekâ bir oyuncunun arabasının lastiğine denk getirdi
export function lastikOyuncu(id,i){if(id===net.me){if(P.car&&(P.inCar||1))patlat(P.car,i)}else ev('lst',id,i)}
export const lastikEv=(a,b)=>{if(a===net.me&&P.car)patlat(P.car,Math.max(0,Math.min(3,b|0)))};
// sürüş etkisi: driveCar her adımda okur
const Z={n:0,hiz:1,tut:1,cek:0,sur:0};
export function lasEtki(c){const m=c.lt||0;if(!m)return null;const n=say(m),on=say(m&3),ar=say(m>>2);Z.n=n;Z.hiz=[1,.66,.46,.34,.26][n];Z.tut=1-.15*on-.17*ar;Z.cek=(m&1?1:0)-(m&2?1:0)+.45*((m&4?1:0)-(m&8?1:0));Z.sur=ar;return Z}
// görünüş, ses, kıvılcım (herkeste, her karede)
let lop=null;
export function lastikFx(c,dt,near){const m=c.lt||0;if(!m||near>70)return;const v=Math.abs(c.v||0);if(v<2.5)return;c.lp=(c.lp||0)+v*dt;for(let i=0;i<4;i++){if(!(m>>i&1))continue;const p=tekerYeri(c,i);if(v>7&&R()<dt*Math.min(70,v*3.4)){const s=Math.sin(c.yaw),k=Math.cos(c.yaw),b=-Math.sign(c.v)*(.4+R()*.35)*v*.5;for(let j=0;j<2;j++)g.fx.p(p.x,(c.y||0)+.05,p.z,s*b+(R()-.5)*2.4,.5+R()*2.2,k*b+(R()-.5)*2.4,.028,.01,9,4.6,1.3,1,.18+R()*.35,1,9,.5)}if(R()<dt*12)g.fx.p(p.x,(c.y||0)+.1,p.z,(R()-.5),.4+R()*.5,(R()-.5),.12,.7+R()*.5,.30,.30,.31,.20,.7+R()*.5,0,-.1,1.4)}}
export function lastikSes(){const c=P.car,on=P.inCar&&c&&!c.t&&(c.lt||0),v=on?Math.abs(c.v):0;if(!lop){if(!on)return;lop=new Loop('teneke','sfx',0)}lop.set(on&&v>2?Math.min(.32,.08+v*.012):0,.45+Math.min(1,v/22)*.7,Math.max(500,900+v*50))}
// tamir: yanında E basılı tut
export const LST=3500;
export function lastikYakin(){const c=P.car;if(!c||c.t||c.wr||P.inCar||!(c.lt||0)||Math.abs(c.v)>.4)return null;for(let i=0;i<4;i++)if(c.lt>>i&1){const p=tekerYeri(c,i);if(Math.hypot(p.x-P.x,p.z-P.z)<1.5)return{i,ad:AD[i],c}}return null}
export function stepneTak(q){if(!SV.stp||!q)return;SV.stp--;q.c.lt&=~(1<<q.i);play('teneke',{g:.6,r:1.2});play('min',{g:.4});g.ui.note('Stepne takıldı: '+q.ad+'. Bagajda '+SV.stp+' stepne kaldı');saveGame()}
export function lastikYenile(c){const n=say(c.lt||0);if(!n||SV.money<n*LST)return false;SV.money-=n*LST;c.lt=0;play('cash');play('teneke',{g:.5,d:.2});saveGame();return true}
