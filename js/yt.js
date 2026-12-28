// YouTube linkiyle şarkı: resmî gömülü oynatıcı, ekranda görünür durur; ses arabaya göre açılıp kısılır
import {g} from './game.js';import {vol} from './audio.js';
export const ytId=s=>{s=String(s||'').trim();const m=s.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|live\/|embed\/|v\/))([A-Za-z0-9_-]{11})(?![A-Za-z0-9_-])/)||s.match(/^([A-Za-z0-9_-]{11})$/);return m?m[1]:''};
export const ytMi=k=>typeof k==='string'&&/^yt:[A-Za-z0-9_-]{11}$/.test(k);
export const YT_VAR=()=>!!window.MEKAN_DIS;
let api=null,pl=null,hazir=0,su='',kut=null,kay=0,kot='',vs=-1;export const YTD={bitti:null,ad:null,hata:null};
const yukle=()=>api||(api=new Promise((r,j)=>{if(window.YT&&window.YT.Player)return r();window.onYouTubeIframeAPIReady=()=>r();const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>{api=null;s.remove();j(new Error('ag'))};document.head.append(s);setTimeout(()=>j(new Error('sure')),12000)}));
function kutu(){if(kut)return kut;kut=document.createElement('div');kut.id='ytk';kut.style.cssText='position:fixed;right:16px;top:96px;width:214px;height:200px;z-index:5;border-radius:8px;overflow:hidden;background:#000;box-shadow:0 6px 22px rgba(0,0,0,.45)';const d=document.createElement('div');d.id='ytp';kut.append(d);{const v=document.getElementById('veil');v?v.before(kut):document.body.append(kut)}ytKat(g.ui.open);return kut}
const HT={2:'Link hatalı',5:'Video oynatılamadı',100:'Video silinmiş ya da gizli',101:'Bu videonun sahibi başka sitede çalınmasına izin vermiyor',150:'Bu videonun sahibi başka sitede çalınmasına izin vermiyor',153:'YouTube bu sayfada açılmadı'};
async function kur(){kutu();try{await yukle()}catch(e){if(kut)kut.style.display='none';kot=su;su='';g.ui.note('YouTube\'a ulaşılamadı','bad');return}if(pl)return;pl=new window.YT.Player('ytp',{width:214,height:200,playerVars:{playsinline:1,rel:0,controls:1,fs:0,disablekb:1,origin:location.origin},events:{onReady(){hazir=1;vs=-1;const f=pl.getIframe();f.tabIndex=-1;if(su)git()},onStateChange(e){if(e.data===1){const v=pl.getVideoData&&pl.getVideoData();if(v&&v.title&&YTD.ad)YTD.ad('yt:'+su,v.title,Math.round(pl.getDuration()||0))}if(e.data===0&&YTD.bitti)YTD.bitti('yt:'+su)},onError(e){const k=su;kot=k;su='';kut.style.display='none';g.ui.note(HT[e.data]||'Video oynatılamadı','bad');YTD.hata&&YTD.hata('yt:'+k)}}})}
let bas=0;const git=()=>{pl.loadVideoById({videoId:su,startSeconds:Math.max(0,Date.now()/1000-bas)});vs=-1;kay=0};
// her kare: k çalan, t0 başlangıç saati, v 0..1
export function ytCal(k,t0,v){const id=k.slice(3);if(kot===id)return;if(kot&&kot!==id)kot='';if(su!==id||Math.abs(bas-t0)>1.5){su=id;bas=t0;if(kut)kut.style.display='';if(pl&&hazir)git();else kur()}if(!pl||!hazir||!pl.setVolume)return;kut.style.display='';const s=Math.round(Math.max(0,Math.min(1,v*vol.master*Math.min(1,vol.music*1.6)))*100);if(s!==vs){vs=s;pl.setVolume(s)}
  if((kay+=1)%300===0&&pl.getPlayerState()===1){const d=pl.getDuration()||0,p=Date.now()/1000-bas,f=Math.abs(pl.getCurrentTime()-p);if(f>3&&d&&p<d-4)pl.seekTo(p,true)}}
export function ytSus(){if(!su)return;su='';if(pl&&hazir&&pl.stopVideo)pl.stopVideo();if(kut)kut.style.display='none'}
// menü açıkken kutu menünün arkasına geçer, düğmeleri örtmez
export const ytKat=ac=>{if(!kut)return;const z=ac?'auto':'5';if(kut.style.zIndex!==z)kut.style.zIndex=z};
export const ytDurum=()=>({su,hazir,st:pl&&hazir?pl.getPlayerState():null,t:pl&&hazir?pl.getCurrentTime():null,v:vs,kot});
