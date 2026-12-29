// Telefondan arkadaşa para: karşı taraf "aldım" diyene kadar yeniden yollanır, iki kez sayılmaz, arkadaş çıkarsa para geri döner.
import {g,P,SV,saveGame,ev} from './game.js';import {play} from './audio.js';import {net} from './net.js';
const EN=9000000,yol=new Map(),alinan=new Set();let no=Date.now()%1e8;const tl=n=>n.toLocaleString('tr-TR')+' ₺';
const yolla=q=>{q.t=2;ev('para',q.id,q.no+'.'+q.n)};
export function gonder(id,n){n=Math.floor(+n);const r=g.rem.get(id);if(!r)return'Arkadaşın oyunda değil';if(g.adm.on)return'Admin modunda para gönderilmez';if(!(n>=1))return'Bir tutar yaz';if(n>EN)return'Tek seferde en çok '+tl(EN);if(n>SV.money)return'Paran yetmiyor';SV.money-=n;saveGame();const q={no:++no,id,n,ad:r.name,y:0};yol.set(q.no,q);yolla(q);play('tel',{g:.5});return''}
export function stepPara(dt){for(const q of yol.values()){if(!g.rem.has(q.id)){if((q.y+=dt)>4){yol.delete(q.no);SV.money+=q.n;saveGame();g.ui.note(q.ad+' oyundan çıktı, '+tl(q.n)+' geri geldi')}continue}q.y=0;if((q.t-=dt)<=0)yolla(q)}}
export function paraEv(r,t,a,b){if(a!==net.me)return;if(t==='paral'){const q=yol.get(+b);if(!q||q.id!==r.id)return;yol.delete(q.no);play('cash',{g:.6});g.ui.note(q.ad+' parayı aldı: '+tl(q.n));return}
  const m=/^(\d{1,9})\.(\d{1,7})$/.exec(b);if(!m||g.adm.on)return;const n=+m[2],k=r.id+'.'+m[1];if(n<1||n>EN)return;if(!alinan.has(k)){alinan.add(k);SV.money+=n;saveGame();play('cash');g.ui.note(r.name+' sana '+tl(n)+' gönderdi')}ev('paral',r.id,+m[1])}
export const yolda=()=>[...yol.values()].reduce((a,q)=>a+q.n,0);
