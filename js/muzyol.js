// Radyodaki şarkıyı oda bağlantısından arkadaşa taşır: dinleyen parça parça ister, ilk parçalar gelince çalmaya başlar.
// Gelen şarkı yalnızca açık oyunun belleğinde durur, arkadaşın listesine eklenmez.
import {net} from './net.js';
const CH=12000,EN=40e6,PEN=8,ind=new Map(),gel=new Map(),oku=new Map();let kaynak=null;
export const kur=f=>{kaynak=f};export const muzVar=()=>!!(net.oda&&net.oda.muzYolla&&net.oda.say);
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)};
const coz=t=>{const s=atob(t),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u};
export const parmak=a=>{const u=new Uint8Array(a);let h=2166136261;for(let i=0;i<u.length;i+=Math.max(1,u.length>>14)){h^=u[i];h=Math.imul(h,16777619)}return u.length.toString(36)+'-'+(h>>>0).toString(36)};
export const gelen=k=>gel.get(k)||null;
export const yuzde=k=>{const q=ind.get(k);return q&&q.n?Math.floor(q.al/q.n*100):0};
// baştan kesintisiz gelen kısım (mp3 yarım da çözülür)
export function bas(k){const q=ind.get(k);if(!q||!q.n)return null;while(q.on<q.n&&q.p[q.on])q.on++;if(q.on<q.dene)return null;q.dene=q.on*2.5;const u=new Uint8Array(q.p.slice(0,q.on).reduce((a,x)=>a+x.length,0));let o=0;for(let i=0;i<q.on;i++){u.set(q.p[i],o);o+=q.p[i].length}return u.buffer}
export function iste(k,fr){if(!muzVar()||gel.has(k))return;let q=ind.get(k);if(!q){for(const[e,x]of ind)if(performance.now()-x.son>20000)ind.delete(e);if(ind.size>2)return;q={fr,n:0,p:[],al:0,on:0,dene:16,w:new Map(),son:0,kt:0};ind.set(k,q)}q.fr=fr;if(q.kt>2)return;const t=performance.now();q.son=t;for(const[i,z]of q.w)if(t-z>5000)q.w.delete(i);
  const yol=i=>{q.w.set(i,t);net.oda.muzYolla({y:'i',to:fr,fr:net.me,k,i})};if(!q.n){if(!q.w.size)yol(0);return}for(let i=q.on;i<q.n&&q.w.size<PEN;i++)if(!q.p[i]&&!q.w.has(i))yol(i)}
export async function al(m){if(typeof m.k!=='string'||m.k.length>24||!Number.isInteger(m.i)||m.i<0||m.i>4000||typeof m.fr!=='string')return;
  if(m.y==='i'){if(!kaynak)return;let a=oku.get(m.k);if(!a){a=kaynak(m.k);oku.set(m.k,a);if(oku.size>3)oku.delete(oku.keys().next().value)}a=await a;if(!a){oku.delete(m.k);return}if(a.byteLength>EN)return;const n=Math.ceil(a.byteLength/CH);if(m.i>=n)return;net.oda.muzYolla({y:'c',to:m.fr,fr:net.me,k:m.k,i:m.i,n,b:b64(new Uint8Array(a,m.i*CH,Math.min(CH,a.byteLength-m.i*CH)))});return}
  if(m.y!=='c')return;const q=ind.get(m.k);if(!q||q.fr!==m.fr||typeof m.b!=='string'||m.b.length>CH*1.4||!Number.isInteger(m.n)||m.n<1||m.n>EN/CH+1||m.i>=m.n||q.n&&q.n!==m.n)return;q.n=m.n;q.w.delete(m.i);if(q.p[m.i])return;try{q.p[m.i]=coz(m.b)}catch(e){return}q.al++;
  if(q.al===q.n){const u=new Uint8Array(q.p.reduce((a,x)=>a+x.length,0));let o=0;for(const x of q.p){u.set(x,o);o+=x.length}if(parmak(u.buffer)===m.k){gel.set(m.k,u.buffer);ind.delete(m.k);if(gel.size>5)gel.delete(gel.keys().next().value)}else{Object.assign(q,{n:0,p:[],al:0,on:0,dene:16,kt:q.kt+1});q.w.clear()}}else iste(m.k,q.fr)}
