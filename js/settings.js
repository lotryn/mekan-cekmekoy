// Ayarlar: CS2 tarzı fare, nişangâh, silah görünümü, görüntü, ses, tuşlar
export const DEF={
 sens:1.25,zoom:1,inv:0,raw:1,adsTog:0,crTog:0,
 cs:4,clen:3,cth:1,cgap:-1,cout:1,coutT:1,cdot:0,ct:0,ccol:1,cr:50,cg:250,cb:50,ca:255,crec:0,cads:0,
 vx:0,vy:0,vz:0,vf:54,vbob:1,fov:80,
 pre:'yuksek',res:0,scale:1,shadow:2,ao:1,bloom:1,rays:1,dof:0,cine:1,aa:1,grain:1,sharp:.35,bright:1,view:650,fps:0,dyn:1,qset:0,sur:2,
 ayna:1,traf:1,yans:1,gun:1,
 master:.8,sfx:1,music:.45,amb:.6,
 hud:1,hcol:'#ff8a5c',rad:1,rrot:1,rz:1,blood:1,shake:1,
 keys:{fwd:'KeyW',back:'KeyS',left:'KeyA',right:'KeyD',jump:'Space',crouch:'ControlLeft',walk:'AltLeft',sprint:'ShiftLeft',fire:'Mouse0',ads:'Mouse2',reload:'KeyR',use:'KeyE',veh:'KeyF',cam:'KeyV',insp:'KeyT',g1:'Digit1',g2:'Digit2',g3:'Digit3',last:'KeyQ',map:'KeyM',call:'KeyK',mis:'Tab',heal:'KeyH',adm:'KeyP',horn:'KeyH',radyo:'KeyR',man:'KeyG',bos:'KeyX',env:'KeyZ',tel:'KeyB',canta:'KeyI',cakar:'KeyC'}
};
export const ARABA=['horn','radyo','cakar'];
export const PRESET={
 dusuk:{res:0,scale:.7,shadow:1,ao:0,bloom:0,rays:0,dof:0,aa:0,view:380},orta:{res:0,scale:.85,shadow:2,ao:0,bloom:1,rays:0,dof:0,aa:0,view:500},
 yuksek:{res:0,scale:1,shadow:2,ao:1,bloom:1,rays:1,dof:0,aa:1,view:650},sinema:{res:2160,scale:1,shadow:3,ao:1,bloom:1,rays:1,dof:0,aa:1,view:900}};
const K='mekan-ayar-1';export const S=structuredClone(DEF);
try{const j=JSON.parse(localStorage.getItem(K)||'{}');for(const k in j)if(k in DEF){if(k==='keys')Object.assign(S.keys,j.keys);else if(typeof j[k]===typeof DEF[k])S[k]=j[k]}if(j.sur!==2){S.dof=0;S.sur=2}}catch(e){}
export const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
export const COLS=['#fa3232','#32fa32','#fafa32','#3232fa','#32fafa'];
export const ccolor=()=>S.ccol<5?COLS[S.ccol]:`rgb(${S.cr},${S.cg},${S.cb})`;
export const KEYN=k=>({Mouse0:'Sol tık',Mouse1:'Orta tık',Mouse2:'Sağ tık',Mouse3:'Fare 4',Mouse4:'Fare 5',Space:'Boşluk',ControlLeft:'Sol Ctrl',ShiftLeft:'Sol Shift',AltLeft:'Sol Alt',Tab:'Tab',WheelUp:'Tekerlek ↑',WheelDown:'Tekerlek ↓',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→'}[k]||k.replace(/^Key|^Digit/,''));
// --- CS2 nişangâh kodu
const DC='ABCDEFGHJKLMNOPQRSTUVWXYZabcdefhijkmnopqrstuvwxyz23456789';const i8=x=>x>127?x-256:x;
export function fromCS(code){const c=code.trim().replace(/^CSGO-?/i,'').replace(/-/g,'');if(c.length!==25)return null;let n=0n;for(const ch of [...c].reverse()){const i=DC.indexOf(ch);if(i<0)return null;n=n*57n+BigInt(i)}const h=n.toString(16).padStart(36,'0');const b=[];for(let i=0;i<36;i+=2)b.push(parseInt(h.slice(i,i+2),16));
  if(b.slice(1).reduce((a,x)=>a+x,0)%256!==b[0])return null;
  if(b[1]===3||b[1]===4){const t=b[10]|b[11]<<8|b[12]<<16|b[13]<<24,H=(b[14]|b[15]<<8)||1080,u=v=>Math.round(v*4800/H)/10;return{cs:b[2]&15,crec:b[2]>>4&1,cdot:b[2]>>6&1,ct:b[2]>>7&1,cr:b[3],cg:b[4],cb:b[5],ca:b[6],ccol:5,cgap:Math.round(u(b[7])*10-40)/10,clen:u(b[8]),cth:Math.max(.2,u(t>>23&31)),cout:(b[1]===3?b[2]>>5&1:(b[13]>>4&3)?1:0),coutT:1}}
  if(b[1]!==1)return null;
  return{cgap:i8(b[2])/10,coutT:b[3]/2,cr:b[4],cg:b[5],cb:b[6],ca:(b[13]>>4&4)?b[7]:255,crec:b[8]>>7,ccol:b[10]&7,cout:b[10]&8?1:0,cth:b[12]/10,cdot:b[13]>>4&1,ct:b[13]>>4&8?1:0,cs:(b[13]&15)>>1,clen:(((b[15]&31)<<8)+b[14])/10}}
export function toCS(){const u=x=>(x+256)%256,b=[0,1,u(Math.round(S.cgap*10)),Math.round(S.coutT*2),S.cr,S.cg,S.cb,S.ca,7|(S.crec<<7),30,(S.ccol&7)|(S.cout?8:0)|(10<<4),5|(3<<4),Math.round(S.cth*10),(S.cs<<1)|((S.cdot|2*0|4|(S.ct?8:0))<<4),Math.round(S.clen*10)&255,Math.round(S.clen*10)>>8&31,0,0];b[0]=b.slice(1).reduce((a,x)=>a+x,0)%256;let n=BigInt('0x'+b.map(x=>x.toString(16).padStart(2,'0')).join('')),s='';for(let i=0;i<25;i++){s+=DC[Number(n%57n)];n/=57n}return'CSGO-'+s.match(/.{5}/g).join('-')}
// nişangâh çizimi (CS oranları: 1 birim ≈ yükseklik/480 piksel)
export function drawCross(x,cx,cy,h,spread=0,o={}){const k=h/480,dyn=S.cs===2||S.cs===3||S.cs===5;const th=Math.max(1,Math.round(S.cth*k)),len=Math.round(S.clen*k),gap=Math.round((S.cgap+4)*k+(dyn?spread*h*.5:0)),ot=S.cout?Math.max(1,Math.round(S.coutT*k*.5)):0;const a=S.ca/255;x.save();x.globalAlpha=a*(o.a??1);
  const w=th/2,R=[];if(len>0){R.push([cx-gap-len-w,cy-w,len,th],[cx+gap+w,cy-w,len,th],[cx-w,cy+gap+w,th,len]);if(!S.ct)R.push([cx-w,cy-gap-len-w,th,len])}if(S.cdot)R.push([cx-w,cy-w,th,th]);const r=R.map(q=>q.map(Math.round));
  if(ot){x.fillStyle='#000';for(const[q,e,c,d]of r)x.fillRect(q-ot,e-ot,c+2*ot,d+2*ot)}x.fillStyle=ccolor();for(const q of r)x.fillRect(...q);x.restore()}
const T=(k,l,o={})=>({k,l,...o}),Rg=(k,l,a,b,s,o={})=>T(k,l,{r:[a,b,s],...o}),Tg=(k,l,o={})=>T(k,l,{t:1,...o}),Sl=(k,l,op,o={})=>T(k,l,{s:op,...o});
export const TABS=[
 ['Fare',[Rg('sens','Fare hassasiyeti',.05,8,.01,{h:'CS2 ile aynı ölçek: orada kaç kullanıyorsan buraya da onu yaz.'}),Rg('zoom','Nişan alırken hassasiyet',.1,3,.01),Tg('raw','Ham fare girişi',{h:'Windows ivmesini kapatır.'}),Tg('inv','Dikey ekseni ters çevir'),Tg('adsTog','Nişan: bas-bırak yerine aç-kapa'),Tg('crTog','Çömelme: aç-kapa')]],
 ['Nişangâh',[{x:'prev'},Sl('cs','Stil',[[4,'Klasik statik'],[5,'Klasik (hareketli)'],[2,'Klasik dinamik']]),Rg('clen','Uzunluk',0,10,.1),Rg('cth','Kalınlık',.1,6,.1),Rg('cgap','Boşluk',-10,10,.1),Tg('cout','Dış çizgi'),Rg('coutT','Dış çizgi kalınlığı',.5,3,.5),Tg('cdot','Orta nokta'),Tg('ct','T stili (üst çizgi yok)'),Sl('ccol','Renk',[[0,'Kırmızı'],[1,'Yeşil'],[2,'Sarı'],[3,'Mavi'],[4,'Camgöbeği'],[5,'Özel']]),Rg('cr','Kırmızı',0,255,1,{c:1}),Rg('cg','Yeşil',0,255,1,{c:1}),Rg('cb','Mavi',0,255,1,{c:1}),Rg('ca','Opaklık',20,255,1),Tg('crec','Geri tepmeyi takip et'),Tg('cads','Nişan alırken de göster'),{x:'code'}]],
 ['Silah görünümü',[Rg('fov','Görüş açısı (FOV)',60,105,1),Rg('vf','Silah görüş açısı',42,68,1),Rg('vx','Sağ / sol',-2.5,2.5,.1),Rg('vy','İleri / geri',-2,2,.1),Rg('vz','Yukarı / aşağı',-2,2,.1),Rg('vbob','Yürüme sallantısı',0,1.5,.05),Rg('shake','Ekran sarsıntısı',0,1.5,.05)]],
 ['Görüntü',[Tg('dyn','Akıcı mod',{h:'Oyun kasarsa çözünürlüğü kendiliğinden biraz düşürür, rahatlayınca geri açar.'}),Sl('pre','Hazır ayar',[['dusuk','Düşük'],['orta','Orta'],['yuksek','Yüksek'],['sinema','4K Sinema']]),Sl('res','Çözünürlük',[[0,'Ekrana göre'],[1080,'1080p'],[1440,'1440p'],[2160,'4K (2160p)']],{g:1}),Rg('scale','Çözünürlük ölçeği',.4,2,.05,{g:1,h:'Yalnızca "Ekrana göre" seçiliyken.'}),Sl('shadow','Gölgeler',[[0,'Kapalı'],[1,'Düşük'],[2,'Yüksek'],[3,'Sinema']],{g:1}),Tg('ao','Köşe gölgeleri (AO)',{g:1}),Tg('bloom','Işık parlaması',{g:1}),Tg('rays','Işık huzmeleri',{g:1}),Tg('dof','Alan derinliği',{g:1}),Tg('cine','Sinema lensi',{g:1}),Tg('aa','Kenar yumuşatma (4x MSAA)',{g:1}),Tg('yans','Islak zemin ve yansıma',{g:1,h:'Yansıma için köşe gölgeleri de açık olmalı.'}),Tg('grain','Film greni',{g:1}),Rg('sharp','Keskinlik',0,1,.05,{g:1}),Rg('bright','Parlaklık',.6,1.8,.02,{g:1}),Rg('view','Görüş mesafesi (m)',250,1100,10),Tg('ayna','Dikiz aynası arkayı göstersin',{h:'Araba içindeyken biraz daha güç ister.'}),Sl('traf','Trafik ve mahalleli',[[0,'Kapalı'],[1,'Az'],[2,'Orta']],{h:'Ortak oyunda odayı kuranın ayarı geçerli.'}),Tg('gun','Zaman aksın',{h:'Gece ve gündüz kendi gelir. Ortak oyunda odayı kuranın ayarı geçerli.'}),Tg('fps','FPS göster')]],
 ['Ses',[Rg('master','Ana ses',0,1,.01,{a:1}),Rg('sfx','Efektler',0,1,.01,{a:1}),Rg('music','Müzik',0,1,.01,{a:1}),Rg('amb','Şehir sesi',0,1,.01,{a:1})]],
 ['Ekran bilgisi',[Rg('hud','HUD boyutu',.7,1.4,.05),Sl('hcol','HUD rengi',[['#ff8a5c','Kiremit'],['#ffffff','Beyaz'],['#f2c14e','Sarı'],['#6fe08a','Yeşil'],['#6cc4ff','Mavi']]),Rg('rad','Radar boyutu',.7,1.6,.05),Rg('rz','Radar yakınlaştırma',.5,2,.05),Tg('rrot','Radar oyuncuyla dönsün'),Tg('blood','Kan efekti')]],
 ['Tuşlar',Object.entries({fwd:'İleri',back:'Geri',left:'Sol',right:'Sağ',jump:'Zıpla',crouch:'Çömel',walk:'Sessiz yürü',sprint:'Koş, arabada nitro',fire:'Ateş',ads:'Nişan al',reload:'Şarjör değiştir',insp:'Silahı incele',g1:'1. silah',g2:'2. silah',g3:'Beyzbol sopası',last:'Önceki silah',use:'Etkileşim',veh:'Araca bin / in',call:'Aracını çağır',heal:'Bandaj kullan',cam:'Kamera değiştir',mis:'Görevler',map:'Büyük harita',adm:'Admin modu',horn:'Korna (arabada)',cakar:'Çakar ve siren (arabada)',radyo:'Radyo (arabada, basılı tut: seç)',man:'Mangal kur / topla',bos:'Boş el / silahı al',env:'Envanter tekerleği (basılı tut)',tel:'Telefon',canta:'Çanta'}).map(([k,l])=>({k,l,key:1}))]];
