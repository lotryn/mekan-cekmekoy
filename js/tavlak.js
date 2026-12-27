// Tavla kuralları ve rakip aklı (çizim yok). Konum hep sırası gelen oyuncunun gözünden:
// p[1..24] taşlar (artı: benim, eksi: rakip), ben 24'ten 1'e doğru oynarım; p[25] kırığım, p[0] topladığım, p[26] rakip kırık, p[27] rakip toplanan
export const basla=()=>{const p=new Array(28).fill(0);p[24]=2;p[13]=5;p[8]=3;p[6]=5;p[1]=-2;p[12]=-5;p[17]=-3;p[19]=-5;return p};
export const cevir=p=>{const q=new Array(28).fill(0);for(let i=1;i<25;i++)q[i]=p[25-i]?-p[25-i]:0;q[25]=p[26];q[26]=p[25];q[0]=p[27];q[27]=p[0];return q};
const evde=p=>{if(p[25])return false;for(let i=7;i<25;i++)if(p[i]>0)return false;return true};
// f'ten d zarıyla gidilebilir mi: hedef kare, olmazsa -1
export function hedef(p,f,d){if(p[25]&&f!==25)return-1;if(f===25){if(!p[25])return-1}else if(!(p[f]>0))return-1;const t=f-d;if(t>0)return p[t]<-1?-1:t;if(f===25||!evde(p))return-1;if(t===0)return 0;for(let i=f+1;i<7;i++)if(p[i]>0)return-1;return 0}
export function oyna(p,f,t){const q=p.slice();q[f]--;if(t===0)q[0]++;else if(q[t]===-1){q[t]=1;q[26]++}else q[t]++;return q}
const say=zs=>zs[0]===zs[1]?[zs[0],zs[0],zs[0],zs[0]]:[zs[0],zs[1]];export const zarla=say;
// bütün dizilimler: en çok zar kullananlar; tek zar oynanabiliyorsa büyüğü zorunlu
export function diziler(p,L){const son=new Map();let mx=0;const git=(q,z,m)=>{let ok=0;const g=new Set();for(let i=0;i<z.length;i++){const d=z[i];if(g.has(d))continue;g.add(d);const k=z.slice(0,i).concat(z.slice(i+1));for(let f=25;f>0;f--){const t=hedef(q,f,d);if(t<0)continue;ok=1;git(oyna(q,f,t),k,[...m,[f,t,d]])}}if(!ok){if(m.length<mx)return;if(m.length>mx){mx=m.length;son.clear()}const k=q.join();if(!son.has(k)||m.length===1&&m[0][2]>son.get(k).m[0][2])son.set(k,{q,m})}};
  git(p,L,[]);let A=[...son.values()];if(mx===0)return[];if(mx===1&&L.length===2&&L[0]!==L[1]){const b=Math.max(...A.map(a=>a.m[0][2]));A=A.filter(a=>a.m[0][2]===b)}return A}
// o anki elde (kalan zarlar L) hangi ilk hamleler kurala uygun
export function uygun(p,L){const S=new Map();if(!L.length)return[];let mx=0;const R=[];const der=(q,z)=>{let b=0;const g=new Set();for(let i=0;i<z.length;i++){const d=z[i];if(g.has(d))continue;g.add(d);const k=z.slice(0,i).concat(z.slice(i+1));for(let f=25;f>0;f--){const t=hedef(q,f,d);if(t<0)continue;if(!k.length)return Math.max(b,1);const kk=oyna(q,f,t),ky=kk.join()+'|'+k.join();let v=S.get(ky);if(v===undefined){v=der(kk,k);S.set(ky,v)}b=Math.max(b,1+v);if(b===z.length)return b}}return b};
  const g=new Set();for(let i=0;i<L.length;i++){const d=L[i];if(g.has(d))continue;g.add(d);const k=L.slice(0,i).concat(L.slice(i+1));for(let f=25;f>0;f--){const t=hedef(p,f,d);if(t<0)continue;const n=1+(k.length?der(oyna(p,f,t),k):0);R.push({f,t,d,n});mx=Math.max(mx,n)}}
  let A=R.filter(r=>r.n===mx);if(mx===1&&L.length===2&&L[0]!==L[1]){const b=Math.max(...A.map(r=>r.d));A=A.filter(r=>r.d===b)}return A}
export const pip=p=>{let a=p[25]*25,b=p[26]*25;for(let i=1;i<25;i++)if(p[i]>0)a+=p[i]*i;else b-=p[i]*(25-i);return[a,b]};
// q: ben oynadıktan sonraki konum
function deger(q){let v=0;const[a,b]=pip(q);let don=0,enG=0,enR=25;for(let i=1;i<25;i++){if(q[i]>0)enG=i;if(q[i]<0&&enR===25)enR=i}if(q[25])enG=25;if(q[26])enR=0;const temas=enG>enR; // hâlâ karşılaşma var mı
  v+=q[0]*(temas?6:16)-q[27]*6;v+=(b-a)*(temas?.42:1);if(!temas){for(let i=1;i<7;i++)if(q[i]>0)v-=Math.max(0,q[i]-3)*.6;return v}
  let ev=0,sira=0,enS=0;for(let i=1;i<25;i++){const n=q[i];if(n>1){sira++;enS=Math.max(enS,sira);v+=i<7?4.2+(i>3?1.6:0):i<10?2.8:i>18?(i===20||i===21?4.5:2.6):1;if(i<7)ev++;v-=Math.max(0,n-3)*1.1}else sira=0;
    if(n===1){let vur=0;for(let k=1;k<=24;k++){const s=i-k;if(s<0)break;const c=s===0?q[26]:q[s]<0?-q[s]:0;if(!c)continue;vur+=k<7?(11+(k-1)*1.2)/36:k<13?(k===7?6:k===8?6:k===9?5:k===10?3:k===11?2:3)/36:.02}vur=Math.min(.95,vur);v-=vur*((25-i)*.42+4+(i<7?1.5:0))}}
  let rev=0;for(let i=19;i<25;i++)if(q[i]<-1)rev++;v+=[0,0,1,4,9,16,24][enS>6?6:enS];v+=q[26]*(7+ev*3.2);v-=q[25]*(6+rev*3);return v}
export function akil(p,L,z=0){const A=diziler(p,L);if(!A.length)return null;let b=null,m=-1e9;for(const a of A){const v=deger(a.q)+(z?(Math.random()+Math.random()-1)*z:0);if(v>m){m=v;b=a}}return b}
// sonuç: 0 sürüyor, 1 kazandım, 2 mars
export const bitti=p=>p[0]<15?0:p[27]===0?2:1;
const AD={66:'Düşeş',55:'Dübeş',44:'Dörtcihar',33:'Düse',22:'Dubara',11:'Hepyek',65:'Şeşbeş',64:'Şeşcihar',63:'Şeş ü se',62:'Şeş ü dü',61:'Şeş yek',54:'Penç ü cihar',53:'Penç ü se',52:'Penç ü dü',51:'Penç ü yek',43:'Cihar ü se',42:'Cihar ü dü',41:'Cihar ü yek',32:'Se ü dü',31:'Se yek',21:'Dü yek'};
export const zarAdi=(a,b)=>AD[Math.max(a,b)*10+Math.min(a,b)];
