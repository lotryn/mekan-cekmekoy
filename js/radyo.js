// Araba radyosu: şarkıları oyuncu kendi bilgisayarından seçer, tarayıcısında saklanır; sayfaya yüklenmez.
// Arkadaşta aynı dosya varsa aynı anda aynı yerden çalar, dışarıdan boğuk duyulur.
import {g,P,rideCar} from './game.js';import {play,ctx,busOf} from './audio.js';import {radTex} from './arac.js';
export const RD={k:'',t0:0},SARKI=[];let db=null;const mem=new Map(),buf=new Map(),bekle=new Set();
const ac=()=>new Promise((r,j)=>{try{const q=indexedDB.open('mekan-muzik',1);q.onupgradeneeded=()=>{q.result.createObjectStore('ad',{keyPath:'k'});q.result.createObjectStore('veri')};q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)}catch(e){j(e)}});
const tx=(s,m,f)=>new Promise((r,j)=>{try{const t=db.transaction(s,m),q=f(t.objectStore(s));t.oncomplete=()=>r(q&&q.result);t.onerror=t.onabort=()=>j(t.error)}catch(e){j(e)}});
export async function initRadio(){try{db=await ac();for(const s of await tx('ad','readonly',o=>o.getAll()))if(!SARKI.some(q=>q.k===s.k))SARKI.push(s);SARKI.sort((a,b)=>a.ad.localeCompare(b.ad,'tr'))}catch(e){db=null}g.ui&&g.ui.muzikYenile&&g.ui.muzikYenile()}
const temiz=n=>n.replace(/\.[a-z0-9]{2,4}$/i,'').replace(/[_]+/g,' ').replace(/[\[(][^\])]*(official|video|lyric|audio|clip|klip)[^\])]*[\])]/ig,'').replace(/\s*[-–]?\s*official\s+(music\s+)?(video|audio)?\s*$/i,'').replace(/\s{2,}/g,' ').trim().slice(0,60)||'Şarkı';
export async function ekle(files){let n=0,kotu=0;for(const f of files){try{const a=await f.arrayBuffer(),u=new Uint8Array(a);let h=2166136261;for(let i=0;i<u.length;i+=Math.max(1,u.length>>14)){h^=u[i];h=Math.imul(h,16777619)}const k=u.length.toString(36)+'-'+(h>>>0).toString(36);if(SARKI.some(s=>s.k===k))continue;
    const C=ctx();if(C){const b=await C.decodeAudioData(a.slice(0));f.sure=b.duration}const s={k,ad:temiz(f.name),sure:Math.round(f.sure||0)};if(db)try{await tx('veri','readwrite',o=>o.put(a,k));await tx('ad','readwrite',o=>o.put(s))}catch(e){mem.set(k,a);s.gec=1}else{mem.set(k,a);s.gec=1}SARKI.push(s);n++}catch(e){kotu++}}
  SARKI.sort((a,b)=>a.ad.localeCompare(b.ad,'tr'));return[n,kotu]}
export async function sil(k){const i=SARKI.findIndex(s=>s.k===k);if(i<0)return;SARKI.splice(i,1);mem.delete(k);buf.delete(k);if(RD.k===k)RD.k='';if(db)try{await tx('veri','readwrite',o=>o.delete(k));await tx('ad','readwrite',o=>o.delete(k))}catch(e){}}
async function yukle(k){if(buf.has(k)||bekle.has(k)||!ctx())return;bekle.add(k);try{const a=mem.get(k)||(db&&await tx('veri','readonly',o=>o.get(k)));if(a){const b=await ctx().decodeAudioData(a.slice(0));buf.set(k,b);while(buf.size>2)buf.delete(buf.keys().next().value)}}catch(e){}bekle.delete(k)}
// tek çalar: kaynak değişince yeniden kurulur
const cal={k:'',t0:0,s:null,v:null,f:null};
function dur(){if(cal.s){const s=cal.s,v=cal.v;v.gain.setTargetAtTime(0,ctx().currentTime,.05);setTimeout(()=>{try{s.stop()}catch(e){}},260)}cal.s=null;cal.k=''}
function basla(k,t0){const C=ctx(),b=buf.get(k);cal.k=k;cal.t0=t0;cal.s=C.createBufferSource();cal.s.buffer=b;cal.s.loop=true;cal.v=C.createGain();cal.v.gain.value=0;cal.f=C.createBiquadFilter();cal.f.type='lowpass';cal.s.connect(cal.f);cal.f.connect(cal.v);cal.v.connect(busOf('music'));cal.s.start(0,Math.max(0,Date.now()/1000-t0)%b.duration)}
export function sec(k){RD.k=k||'';RD.t0=Math.floor(Date.now()/1000);play('ui',{r:.7});const s=SARKI.find(s=>s.k===k);g.ui.note(s?'♪ '+s.ad:'Radyo kapalı')}
export function radioNext(){if(!P.drv||!P.car||P.car.t)return false;if(!SARKI.length){g.ui.note('Radyoda şarkı yok. R tuşuna basılı tut, "Şarkı ekle"yi seç');return true}const i=SARKI.findIndex(s=>s.k===RD.k);sec(i+1<SARKI.length?SARKI[i+1].k:'');return true}
export const radPak=()=>{if(!RD.k)return null;const s=SARKI.find(s=>s.k===RD.k);return s?[s.k,RD.t0,s.ad.slice(0,30)]:null};
export const radOku=a=>Array.isArray(a)&&typeof a[0]==='string'&&isFinite(+a[1])?[a[0].slice(0,24),+a[1],String(a[2]||'').slice(0,30)]:null;
let yazi='',kay=0,sonU='';
export function stepRadio(){const c=rideCar();let st=null,vol=0,f=20000;const ben=c&&c.t===0&&!c.wr;if(ben){st=P.ride?g.rem.get(P.ride)?.rd:radPak();vol=P.ln>.5?.75:1;f=P.vfp&&P.ln<.5?17000:6500}
  if(!st){let b=26;for(const r of g.rem.values()){const k=r.car;if(!k||!r.rd||k.t||k.wr||!k.rid)continue;const d=Math.hypot(k.x-P.x,k.z-P.z);if(d<b){b=d;st=r.rd;vol=.55*5/(5+d);f=900+2400/(1+d*.4)}}}
  if(ben){let t=st?st[2].toLocaleUpperCase('tr'):'KAPALI';if(t.length>13){kay+=.05;const q=t+'   ',i=Math.floor(kay)%q.length;t=(q+q).slice(i,i+13)}if(t!==yazi){yazi=t;radTex.set(t)}}
  if(!ctx())return;if(!st){if(cal.s)dur();return}
  const [k,t0,ad]=st;if(!SARKI.some(s=>s.k===k)){if(cal.s)dur();if(P.ride&&sonU!==k){sonU=k;g.ui.note('Arkadaşın "'+ad+'" çalıyor. Bu şarkı sende yok, dosyayı sen de ekle')}return}
  if(cal.k!==k||cal.t0!==t0){if(cal.s)dur();if(buf.has(k))basla(k,t0);else yukle(k);return}
  const T=ctx().currentTime;cal.v.gain.setTargetAtTime(vol*.9,T,.08);cal.f.frequency.setTargetAtTime(f,T,.1);
  if(ben&&P.drv&&RD.k===k&&SARKI.length>1&&Date.now()/1000-t0>cal.s.buffer.duration-.3){const i=SARKI.findIndex(s=>s.k===k);sec(SARKI[(i+1)%SARKI.length].k)}}
export const radioOff=()=>{if(cal.s)dur()};
