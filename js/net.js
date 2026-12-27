// Ortak oyun: yalnızca "presence" kullanır; kaybolan mesaj sorun olmaz çünkü herkes hep son durumunu yollar.
// Kurucu (odaya ilk giren) düşmanları ve görevi yönetir; ayrılırsa sıradaki devralır.
export const net={on:false,room:null,peers:[],me:'yerel',t0:Date.now(),state:null,status:'bekliyor',err:null};
let last=0,bc=null,loc={};
export async function connect(){
  if(new URLSearchParams(location.search).has('yerel')){ // geliştirme: aynı bilgisayarda iki sekme
    net.me=Math.random().toString(36).slice(2,9);bc=new BroadcastChannel('mekan');bc.onmessage=e=>{const m=e.data;if(m.bye)delete loc[m.id];else loc[m.id]={d:m.d,t:performance.now()}};addEventListener('pagehide',()=>bc.postMessage({id:net.me,bye:1}));net.on=true;net.status='bağlı';return}
  if(window.MEKAN_DIS){try{await(await import('./oda.js')).kur(net)}catch(e){net.status='tek';net.err='oda'}return}
  try{const r=window.claude&&await window.claude.use('room');if(!r){net.status='tek';return}net.room=r;net.on=true;net.status='bağlı';
    const er=e=>{net.on=false;net.status='tek';net.err=e&&e.code;net.peers=[]};
    r.onPeers(()=>{},er);r.onConnection(c=>{net.status=c?'bağlı':'kopuk'},er)}catch(e){net.status='tek';net.err=e&&e.code}
}
export function pump(now){ // her karede: karşı tarafları oku
  if(bc){for(const k in loc)if(now-loc[k].t>20000)delete loc[k];net.peers=Object.entries(loc).map(([id,v])=>({id,d:v.d}));return}if(net.oda){net.peers=net.oda.oku(now);return}
  if(!net.room||!net.on){net.peers=[];return}
  const P=net.room.peers(),a=[];for(const p of P){if(p.sameTab){net.me=p.peer;continue}if(p.kind==='agent')continue;const g=p.presence&&p.presence.g;if(g&&typeof g==='object')a.push({id:p.peer,d:g})}net.peers=a}
export function send(now,make,hz=15){if(!net.on||now-last<1000/hz)return;last=now;const d=make();if(bc){bc.postMessage({id:net.me,d});return}if(net.oda){net.oda.yolla(d);return}const p=net.room.presence({g:d});p&&p.catch&&p.catch(e=>{net.err=e&&e.code})}
export function leave(){if(net.oda){net.oda.yolla(null);return}if(net.room&&net.on)net.room.presence({g:null}).catch(()=>{})}
// kurucu: oyundaki en eski
export function hostId(inGame){let b=inGame?{t:net.t0,id:net.me}:null;for(const p of net.peers){if(!p.d.in)continue;const t=+p.d.t0||0;if(!b||t<b.t||(t===b.t&&p.id<b.id))b={t,id:p.id}}return b?b.id:net.me}
// küçük tamsayı paketleme (taban 91)
const A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!#$%&()*+,-./:;=?@[]^_`{|}~ <';const I={};for(let i=0;i<A.length;i++)I[A[i]]=i;
export const enc=(v,n)=>{const m=91**n;v=Math.max(0,Math.min(m-1,Math.round(v)));let s='';for(let i=0;i<n;i++){s=A[v%91]+s;v=Math.floor(v/91)}return s};
export const dec=(s,o,n)=>{let v=0;for(let i=0;i<n;i++)v=v*91+(I[s[o+i]]||0);return v};
