// Karaçam Şantiyesi: keskin nişancı kulesi, siperli uzak çatışma, çelik yelekli ekip
import * as THREE from 'three';import {yer,kalem} from './ozel.js';
import {g,P,SV,allP,go,walk,dmgPlayer,equip,saveGame,ev} from './game.js';import {city} from './city.js';import {GUNS} from './guns.js';import {LIB,clamp,damp,ss} from './chars.js';import {play} from './audio.js';import {net} from './net.js';
const PI=Math.PI,R=Math.random,rnd=s=>{let a=s*1103515245+12345|0;return()=>{a=Math.imul(a^a>>>15,a|1);a^=a+Math.imul(a^a>>>7,a|61);return((a^a>>>14)>>>0)/4294967296}};
const wrap=a=>{a=(a+PI)%(2*PI);return a<0?a+PI:a-PI};
// C: şantiyenin ortası, KULE: nişancı kulesi (doğuya bakar), H: döşeme yüksekliği
export const SNT={ad:'Karaçam Şantiyesi',x:1510,z:608},KULE={x:1394,z:607,H:7.4,w:2.0,d:2.3,mx:1390.6,mz:607.9};
export const SIPER=[]; // {x,z saklanma yeri, px,pz bakma yeri, al: alçak mı}
export const YELEK={zirh:1,riza:1};
export function santiyeHazir(D,sil){sil(D,(x,z,n)=>x>1452&&x<1566&&z>558&&z<660||x>1380&&x<1470&&z>572&&z<644||Math.hypot(x-KULE.x,z-KULE.z)<9)}
const LVH=(root,w,h,yz,x,y,z,yaw)=>{const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);yz(c.getContext('2d'),c.width,c.height);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:.7}));m.position.set(x,y,z);m.rotation.y=yaw;root.add(m)};
export function santiyeKur(city,mats,Buf){const S=city.solid,root=new THREE.Group();city.root.add(root);const r=rnd(41),B=new Buf(),T=new Buf();
  const MT=[0,170,110,0],BO=[0,50,130,0],BT=[11,0,218,0],DZ=[0,0,225,0],AH=[8,0,190,0],TP=[3,0,245,0],DK=[.07,.07,.08];
  const o=(x,z,a=0)=>({x,z,ux:Math.cos(a),uz:-Math.sin(a)}),K=(x,z,w,d,a,h,y=-.1)=>S.box(x,z,w,d,a,y,h,6);
  const sip=(x,z,px,pz,al)=>SIPER.push({x,z,px,pz,al});
  // zemin: sıkışmış toprak, yola inen iz
  {const F=kalem(B,o(0,0));for(let i=0;i<14;i++)for(let j=0;j<12;j++){const x=1458+i*7.6,z=562+j*7.9,v=.80+r()*.16,k=()=>(r()-.5)*(i===0||i===13||j===0||j===11?1.6:0);F.q([[x+k(),.030,z+7.9+k()],[x+7.6+k(),.030,z+7.9+k()],[x+7.6+k(),.030,z+k()],[x+k(),.030,z+k()]],[0,1,0],[v,v*.93,v*.82],TP)}
    for(let i=0;i<12;i++){const x=1376+i*7,z=616+Math.sin(i*.5)*1.2,z2=616+Math.sin((i+1)*.5)*1.2,v=.82+r()*.10;F.q([[x,.034,z+2.4],[x+7,.034,z2+2.4],[x+7,.034,z2-2.4],[x,.034,z-2.4]],[0,1,0],[v,v*.94,v*.84],TP)}}
  // sac çit: kuzey, güney, doğu
  const cit=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),a=Math.atan2(-(z1-z0),x1-x0),n=Math.round(L/2.4),m=o((x0+x1)/2,(z0+z1)/2,a),F=kalem(B,m);for(let i=0;i<n;i++){const u=-L/2+(i+.5)*L/n,c=r()<.18?[.72,.70,.66]:r()<.3?[.16,.34,.52]:[.20,.40,.60],w=L/n;F(u,.08,0,w-.04,2.05+r()*.05,.035,c,BO);for(let k=0;k<5;k++)F(u-w/2+(k+.5)*w/5,.08,.03,.09,2.05,.03,c.map(v=>v*.92),BO);F(u-w/2,0,-.06,.07,2.3,.07,[.55,.56,.57],MT)}K((x0+x1)/2,(z0+z1)/2,L,.14,a,2.2)};
  cit(1462,561,1562,561);cit(1462,656,1562,656);cit(1562,561,1562,656);
  // beton bariyer (alçak siper)
  const bar=(x,z,a=PI/2,n=1)=>{const F=kalem(B,o(x,z,a));for(let i=0;i<n;i++){const u=(i-(n-1)/2)*2.06,v=.74+r()*.12,c=[v,v*.985,v*.95];F(u,.03,0,2.0,.22,.62,c,BT);F(u,.25,0,2.0,.30,.40,c,BT);F(u,.55,0,2.0,.50,.24,c,BT);if(r()<.6)F(u,.72,.125,1.9,.14,.012,r()<.5?[.85,.12,.08]:[.95,.72,.08],DZ)}K(x,z,2.06*n,.5,a,1.05);const sx=Math.sin(a),cz=Math.cos(a),yo=sx>.3?1:sx<-.3?-1:1;for(let i=0;i<n;i++){const u=(i-(n-1)/2)*2.06,X=x+Math.cos(a)*u,Z=z-Math.sin(a)*u;sip(X+.62*Math.abs(sx),Z+.62*cz*yo,X+.62*Math.abs(sx),Z+.62*cz*yo,1)}};
  // konteyner (yüksek siper, yandan bakılır)
  const kon=(x,z,a,c,ust=0)=>{const y0=ust?2.62:.03,F=kalem(B,o(x,z,a));F(0,y0,0,6.06,2.58,2.42,c,BO);for(let i=0;i<20;i++){const u=-2.9+i*.305;for(const s of[-1,1])F(u,y0+.12,s*1.22,.14,2.34,.05,c.map(v=>v*.90),BO)}for(let i=0;i<7;i++)for(const s of[-1,1])F(s*3.04,y0+.12,-1.0+i*.33,.05,2.34,.14,c.map(v=>v*.88),BO);for(const s of[-1,1])for(const e of[-1,1]){F(s*2.98,y0,e*1.17,.16,2.6,.16,c.map(v=>v*.75),BO)}for(const e of[-.35,.35]){F(3.09,y0+.15,e,.04,2.3,.04,[.7,.71,.72],MT)}
    if(ust)return;K(x,z,6.08,2.46,a,ust===0&&kon.u===1?5.2:2.62);const ca=Math.cos(a),sa=-Math.sin(a);/* uzun eksen */const dik=Math.abs(sa)>.7;if(dik){for(const s of[-1,1]){const X=x+1.75,Z=z+s*2.3;sip(X,Z,x+1.0,z+s*3.75,0)}}else for(const s of[-1,1])sip(x+3.6,z+s*.6,x+3.3,z+s*1.95,0)};
  // tuğla paleti, çimento, boru yığını
  const pal=(x,z,a,t)=>{const F=kalem(B,o(x,z,a));F(0,.03,0,1.25,.12,1.05,[.55,.42,.28],AH);if(t===0){for(let j=0;j<8;j++)for(let i=0;i<5;i++)F(-.48+i*.24,.16+j*.118,0,.225,.108,.98,[.62+r()*.12,.27+r()*.05,.17],DZ)}else for(let j=0;j<6;j++)for(const s of[-1,1])F(s*.3,.16+j*.155,(r()-.5)*.04,.58,.14,.98,[.80,.79,.74].map(v=>v*(.92+r()*.1)),DZ);K(x,z,1.3,1.1,a,1.12);sip(x+1.05,z,x+1.05,z,1)};
  const boru=(x,z,a)=>{const F=kalem(B,o(x,z,a)),ro=.56;const L=[[-1.14,ro],[0,ro],[1.14,ro],[-.57,ro+.98],[.57,ro+.98]];for(const[u,y]of L){for(let i=0;i<14;i++){const g0=i/14*2*PI,g1=(i+1)/14*2*PI,m=(g0+g1)/2,p=(q,e,d)=>[u+Math.cos(q)*e,.03+y+Math.sin(q)*e,d],c=[.70,.69,.66];F.q([p(g0,ro,-1.5),p(g1,ro,-1.5),p(g1,ro,1.5),p(g0,ro,1.5)],[Math.cos(m),Math.sin(m),0],c,BT);F.q([p(g0,.43,-1.5),p(g1,.43,-1.5),p(g1,.43,1.5),p(g0,.43,1.5)],[-Math.cos(m),-Math.sin(m),0],[.34,.33,.32],BT);for(const s of[-1.5,1.5])F.q([p(g0,ro,s),p(g1,ro,s),p(g1,.43,s),p(g0,.43,s)],[0,0,s],c,BT)}}K(x,z,3.5,3.0,a,1.95);sip(x+2.3,z-.8,x+2.1,z-2.3,0);sip(x+2.3,z+.8,x+2.1,z+2.3,0)};
  bar(1474,586,PI/2,3);bar(1473,601,PI/2,4);bar(1475,624,PI/2,3);bar(1474,638,PI/2,3);bar(1489,611,PI/2,2);bar(1500,597,PI/2,3);bar(1503,628,PI/2,3);bar(1516,645,PI/2,2);bar(1518,574,PI/2,2);
  const C1=[.52,.17,.12],C2=[.14,.30,.42],C3=[.62,.42,.12],C4=[.30,.36,.30];
  kon(1484,577,PI/2,C1);kon(1486,595,.12,C2);kon.u=1;kon(1493,646,PI/2,C3);kon(1493,646,PI/2,C4,1);kon.u=0;kon(1512,612,PI/2,C4);kon(1509,584,.0,C3);kon(1486,633,0,C2);kon(1520,632,PI/2,C1);
  for(const q of[[1481,607,.1,0],[1482.6,616,-.1,1],[1497,617,.05,0],[1497,571,0,1],[1503,640,.2,0],[1512,597,0,1],[1478,646,0,0],[1525,586,.1,0],[1497,586.5,0,1],[1509,621.5,0,0]])pal(...q);
  boru(1482,625.5,0);boru(1500,606,0);boru(1501,576,PI/2*0);
  // kaba inşaat: kolonlar, döşemeler, filizler, iskele
  {const F=kalem(B,o(1541,601)),W=20,D=26,c=[.70,.69,.66];for(let k=0;k<2;k++){F(0,3.1+k*3.3,0,W+1.2,.24,D+1.2,c,BT);for(let i=0;i<4;i++)for(let j=0;j<5;j++)F(-W/2+i*W/3,k*3.3+.02,-D/2+j*D/4,.46,3.1,.46,c.map(v=>v*(.94+r()*.08)),BT)}for(let i=0;i<4;i++)for(let j=0;j<5;j++){K(1541-W/2+i*W/3,601-D/2+j*D/4,.48,.48,0,6.4);for(const[e,f]of[[-.16,-.16],[.16,-.16],[-.16,.16],[.16,.16]])F.cub(-W/2+i*W/3+e,6.62,-D/2+j*D/4+f,-W/2+i*W/3+e*1.2,7.5+r()*.25,-D/2+j*D/4+f*1.2,.012,[.42,.22,.12],MT)}
    F(0,.03,0,W+1.2,.05,D+1.2,[.62,.61,.59],BT);for(const[u,d,w]of[[-W/2+W/6,-D/2,W/3-.5],[-W/2+W/6,D/2,W/3-.5],[W/2-W/6,D/2,W/3-.5]]){for(let j=0;j<8;j++)F(u,.06+j*.2,d,w,.185,.2,[.60+r()*.06,.28,.18],DZ);K(1541+u,601+d,w,.22,0,1.7)}
    for(let i=0;i<6;i++)for(const y of[0,2,4]){const d=-D/2+i*D/5;F.cub(-W/2-1.5,y,d,-W/2-1.5,y+2,d,.028,[.66,.68,.70],MT);F.cub(-W/2-.7,y,d,-W/2-.7,y+2,d,.028,[.66,.68,.70],MT);if(i<5){F.cub(-W/2-1.5,y+2,d,-W/2-1.5,y+2,d+D/5,.024,[.66,.68,.70],MT);F.cub(-W/2-1.5,y,d,-W/2-1.5,y+2,d+D/5,.018,[.80,.42,.10],MT);if(y)F(-W/2-1.1,y,d+D/10,.7,.05,D/5,[.62,.48,.30],AH)}}}
  // şantiye ofisi: Rıza'nın yeri
  {const F=kalem(B,o(1546,641)),c=[.90,.89,.85];F(0,.3,0,7.2,2.6,3.0,c,BO);F(0,2.9,0,7.5,.14,3.3,[.18,.36,.55],BO);for(const u of[-2.3,2.0]){F(u,1.25,-1.52,1.3,.95,.04,[.10,.13,.16],[0,90,18,0]);F(u,1.2,-1.53,1.42,.05,.05,[.96,.96,.94],DZ)}F(-.1,.3,-1.52,.95,2.05,.05,[.35,.22,.14],AH);F(-.1,.0,-2.0,1.3,.28,.9,[.5,.5,.5],MT);for(const u of[-3,0,3])F(u,.0,0,.4,.3,2.6,[.6,.6,.58],BT);K(1546,641,7.3,3.1,0,3)}
  // kule vinç
  {const F=kalem(B,o(1527,567)),c=[.93,.66,.08],H=27;F(0,0,0,3.2,.7,3.2,[.66,.65,.62],BT);K(1527,567,3.2,3.2,0,3);for(const a of[-.7,.7])for(const d of[-.7,.7])F(a,.7,d,.13,H,.13,c,BO);for(let i=0;i<13;i++){const y=.7+i*H/13,h=H/13,s=i%2?1:-1;for(const e of[-.7,.7]){F.cub(-.7*s,y,e,.7*s,y+h,e,.045,c,BO);F.cub(e,y,-.7*s,e,y+h,.7*s,.045,c,BO);F(0,y+h-.05,e,1.4,.09,.09,c,BO);F(e,y+h-.05,0,.09,.09,1.4,c,BO)}}F(.2,H-.6,1.35,1.4,1.7,1.3,[.86,.87,.85],BO);F(.2,H-.2,2.02,1.2,.9,.03,[.10,.13,.16],[0,90,18,0]);
    const cu=(a,y,d,a1,y1,d1,q=.05)=>F.cub(a,y,d,a1,y1,d1,q,c,BO);cu(0,H+.7,0,0,H+5.4,0,.12);for(const e of[-.55,.55]){cu(-31,H+1,e,9,H+1,e,.07)}cu(-31,H+2.1,0,0,H+2.4,0,.06);for(let i=0;i<20;i++){const a=-31+i*1.55;for(const e of[-.55,.55]){cu(a,H+1,e,a+.78,H+2.1+i*.012,0,.03);cu(a+.78,H+2.1+i*.012,0,a+1.55,H+1,e,.03)}cu(a,H+1,-.55,a,H+1,.55,.03)}cu(0,H+5.4,0,-20,H+2.3,0,.03);cu(0,H+5.4,0,8.5,H+1,0,.03);F(7.6,H-.6,0,2.2,1.9,1.3,[.62,.61,.58],BT);cu(-17,H+1,0,-17,12,0,.018);F(-17,11.2,0,.5,.8,.3,[.85,.12,.08],BO);F.cub(-17,11.2,0,-18.2,9.6,.9,.012,DK);F.cub(-17,11.2,0,-15.8,9.6,-.9,.012,DK);for(let i=0;i<6;i++)F(-17,9.2,-.6+i*.24,3.6,.10,.10,[.42,.22,.12],MT)}
  // ışık direkleri ve tabela
  for(const[x,z]of[[1466,592],[1466,622],[1530,618]]){const F=kalem(B,o(x,z));F(0,0,0,.12,6.4,.12,[.55,.56,.57],MT);F(0,6.3,0,1.3,.35,.16,[.2,.21,.22],BO);K(x,z,.2,.2,0,6)}
  {const F=kalem(B,o(1463,611,PI/2));for(const u of[-2.6,2.6])F(u,0,0,.14,4.2,.14,[.4,.41,.42],MT);F(0,2.1,-.02,6,2.2,.06,[.2,.21,.22],BO);K(1463,611-2.6,.2,.2,0,4);K(1463,611+2.6,.2,.2,0,4);LVH(root,5.9,2.1,(x,w,h)=>{x.fillStyle='#e9e4d6';x.fillRect(0,0,w,h);x.fillStyle='#8f1a1c';x.fillRect(0,0,w,h*.36);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='800 '+h*.30+'px "Saira Extra Condensed",sans-serif';x.fillText('KARAÇAM İNŞAAT',w/2,h*.19);x.fillStyle='#1c1f22';x.font='700 '+h*.15+'px "Barlow Semi Condensed",sans-serif';x.fillText('Çekmeköy Vadi Konutları',w/2,h*.50);x.fillText('Teslim: 2019',w/2,h*.68);x.fillStyle='#8f1a1c';x.fillText('İZİNSİZ GİRMEK YASAKTIR',w/2,h*.87);for(let i=0;i<90;i++){x.fillStyle=`rgba(70,50,30,${r()*.14})`;x.fillRect(r()*w,r()*h,2+r()*5,14+r()*70)}},1462.92,3.2,611,-PI/2)}
  {const m=new THREE.Mesh(B.geo(),mats.obj);m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;root.add(m)}
  // ---- nişancı kulesi: boru iskele, tahta döşeme, kum torbası, çatı
  {const{x,z,H,w,d}=KULE,F=kalem(T,o(x,z)),c=[.60,.62,.64];for(const a of[-w-.15,w+.15])for(const e of[-d-.1,0,d+.1]){F.cub(a,0,e,a,H+2.55,e,.055,c,MT);F(a,0,e,.34,.05,.34,[.4,.41,.42],MT);K(x+a,z+e,.2,.2,0,H+2)}
    for(let i=0;i<4;i++){const y=i*H/4,h=H/4,s=i%2?1:-1;for(const a of[-w-.15,w+.15]){F.cub(a,y+h,-d-.1,a,y+h,d+.1,.04,c,MT);F.cub(a,y,-s*(d+.1),a,y+h,s*(d+.1),.03,[.80,.42,.10],MT)}for(const e of[-d-.1,d+.1]){F.cub(-w-.15,y+h,e,w+.15,y+h,e,.04,c,MT);F.cub(-s*(w+.15),y,e,s*(w+.15),y+h,e,.03,[.80,.42,.10],MT)}}
    for(let i=0;i<17;i++)F(0,H-.05,-d+.02+i*(2*d-.04)/16,w*2+.34,.05,.27,[.60+r()*.10,.46+r()*.07,.29],AH);
    // korkuluk: ön ve yanlar tahta + kum torbası; arkada merdiven boşluğu
    const tah=(a,e,L,di)=>{for(let k=0;k<4;k++)F(a,H+.06+k*.235,e,di?.05:L,.215,di?L:.05,[.55+r()*.12,.41+r()*.08,.25],AH)};tah(w+.12,0,2*d+.2,1);tah(0,-d-.08,2*w+.2,0);tah(0,d+.08,2*w+.2,0);tah(-w-.12,-1.05,2*d-2.0,1);
    for(let j=0;j<2;j++)for(let i=0;i<8-j;i++){const e=-d+.32+i*.58+j*.29;F(w-.16,H+.0+j*.17,e,.34,.165,.54,[.62+r()*.06,.55+r()*.05,.40],DZ)}for(let i=0;i<8;i++)F(w+.12,H+1.0,-d+.3+i*.57,.30,.13,.52,[.62+r()*.06,.55+r()*.05,.40],DZ);
    F.q([[-w-.5,H+2.5,-d-.5],[w+.6,H+2.72,-d-.5],[w+.6,H+2.72,d+.5],[-w-.5,H+2.5,d+.5]],[0,1,0],[.34,.42,.36],BO);F.q([[-w-.5,H+2.47,-d-.5],[w+.6,H+2.69,-d-.5],[w+.6,H+2.69,d+.5],[-w-.5,H+2.47,d+.5]],[0,-1,0],[.40,.40,.37],BO);
    // merdiven (arka, güney yarı)
    for(const e of[.72,1.22])F.cub(-w-1.25,0,e,-w-.12,H+.95,e,.035,[.93,.66,.08],BO);for(let i=1;i<24;i++){const t=i/24.5;F.cub(-w-1.25+1.13*t*H/(H+.95),t*H,.72,-w-1.25+1.13*t*H/(H+.95),t*H,1.22,.022,[.93,.66,.08],BO)}
    // sandık ve termos
    F(-w+.45,H,-d+.45,1.0,.42,.5,[.27,.33,.20],AH);F(-w+.45,H+.42,-d+.45,1.04,.05,.54,[.22,.28,.17],AH);F(-w+.25,H+.47,-d+.4,.10,.28,.10,[.70,.12,.10],MT);
    const h1=H+1.12,b=(a,e,W,D)=>S.box(x+a,z+e,W,D,0,H-.25,h1,0);b(w+.10,0,.24,2*d+.3);b(0,-d-.08,2*w+.3,.08);b(0,d+.08,2*w+.3,.08);b(-w-.12,-1.05,.08,2*d-2.0);
    // yalnız kuleden görülebilen siperler kalsın: herkes er geç dürbüne çıkar
    for(let i=SIPER.length-1;i>=0;i--){const s=SIPER[i];if(!S.los(s.px,1.45,s.pz,x+1,H+1.6,z)||!S.los(s.px,1.45,s.pz,x+1,H+1.6,z+1)||S.icinde(s.x,s.z,.3,1.5)||S.icinde(s.px,s.pz,.3,1.5))SIPER.splice(i,1)}
    const m=new THREE.Mesh(T.geo(),mats.obj);m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;root.add(m)}
}
// ---------- kuleye çıkma: P.kule {t: 0..1 merdiven, y: yön}
export const kuleTip=(E,pr)=>{if(P.kule){if(P.kule.on&&P.x<KULE.x-KULE.w+1.0&&P.z>KULE.z+.1){g.ui.tip=E+': Kuleden in';if(pr){P.kule.on=0;P.kule.yon=-1;play('st1',{g:.5})}return true}return false}
  if(Math.hypot(P.x-KULE.mx,P.z-KULE.mz)<1.9){g.ui.tip=E+': Kuleye çık';if(pr){P.kule={t:0,on:0,yon:1};P.vx=P.vz=0;P.ot=null;play('st0',{g:.5})}return true}return false};
export function kuleAdim(dt){const k=P.kule;if(!k)return;if(P.dead||P.inCar||Math.abs(P.x-KULE.x)>6||Math.abs(P.z-KULE.z)>6||g.adm.fly){P.kule=null;return}P.vy=0;P.grnd=true;
  if(k.on){P.y=KULE.H;P.x=clamp(P.x,KULE.x-KULE.w+.05,KULE.x+KULE.w-.42);P.z=clamp(P.z,KULE.z-KULE.d+.32,KULE.z+KULE.d-.32);return}
  k.t+=dt/1.7*k.yon;const o=Math.floor(k.o||0),n=k.t*7;if(Math.floor(n)!==o)play('st'+(Math.abs(Math.floor(n))&3),{g:.35,r:1.25});k.o=n;const t=clamp(k.t,0,1);P.y=KULE.H*Math.min(1,t/.9);P.x=KULE.mx+.35+(KULE.x-KULE.w-.45-KULE.mx)*Math.min(1,t/.9)+(t>.9?(t-.9)*10*.75:0);P.z=KULE.mz;P.vx=P.vz=0;
  if(k.t>=1){k.on=1;P.x=KULE.x-KULE.w+.35}else if(k.t<=0){P.kule=null;P.y=0;P.x=KULE.mx-.3}}
export const kuledeMi=y=>Math.abs(y-KULE.H)<.4;
// ---------- görev tüfeği: AWP ödünç verilir, görev bitince senin olur
export function tufekVer(){if(SV.own.includes('AWP')){if(SV.s2!=='AWP')P.odn=[SV.s2,1];SV.s2='AWP'}else{P.odn=[SV.s2,0];SV.s2='AWP'}P.ammo.AWP=GUNS.AWP.mag;P.res.AWP=60;if(!P.inCar&&!P.dead)equip(2);else P.ekle=1;g.ui.note('Kadir kuleye AWP bırakmış. Sağ tık: dürbün')}
export function tufekDegis(){const o=P.odn;if(!o||!o[0]||SV.s2!=='AWP')return;SV.s2=o[0];if(!P.dead&&!P.inCar)equip(2);g.ui.note(GUNS[o[0]].name+' eline geçti. AWP\'ye dönmek için envanter tekerleği')}
export function tufekBit(ok){const o=P.odn;P.odn=null;if(ok){if(!SV.own.includes('AWP')){SV.own.push('AWP');setTimeout(()=>g.ui.note('AWP artık senin. Tezgâhtan ya da tekerlekten kuşan'),2600)}}else if(o&&!SV.own.includes('AWP')){if(SV.s2==='AWP')SV.s2=o[0];if(!P.bos)equip(P.slot===2&&SV.s2?2:1,true)}saveGame()}
export const oduncVar=()=>!!P.odn&&!SV.own.includes('AWP');
// ---------- uzaktan çatışma: siper al, bak, sık, yer değiştir. n.snp 1: adam, 2: keskin nişancı
let kilit=0;export const siperSil=()=>{for(const s of SIPER)s.n=0};
const hedef=n=>{let b=null,bd=1e9;for(const p of allP()){const r=p.id===net.me?P:g.rem.get(p.id);if(!r)continue;const y=r===P?P.y:r.y||0,d=Math.hypot(p.x-n.x,p.z-n.z)-(y>3?200:0);if(d<bd){bd=d;b={x:p.x,z:p.z,id:p.id,y,cr:r===P?P.cr>.5:r.cr,v:Math.hypot(r.vx||0,r.vz||0),d:Math.hypot(p.x-n.x,p.z-n.z),car:r.inCar}}}return b};
const bosSiper=(n,yk)=>{let L=SIPER.map((s,i)=>({s,i,d:Math.hypot(s.x-n.x,s.z-n.z)})).filter(q=>(!q.s.n||q.s.n===n.id||!g.npcs.has(q.s.n)||g.npcs.get(q.s.n).dead)&&(!yk||q.d>4)&&(n.snp<2||!q.s.al||1));L.sort((a,b)=>a.d-b.d);const q=L[Math.floor(R()*Math.min(L.length,yk?9:4))];return q?q.i:-1};
// geri dönüş false: oyuncular yaklaştı, normal çatışmaya geç
export function siperli(n,dt){const t=hedef(n);if(!t)return true;if(t.d<46&&t.y<3){n.snp=0;if(n.sp!=null&&SIPER[n.sp])SIPER[n.sp].n=0;n.lx=t.x;n.lz=t.z;n.seen=g.time;n.path=null;return false}
  const D=GUNS[n.w];n.react=Math.max(0,(n.react||0)-dt);n.aim=1;n.sit=0;if(n.react>0){n.mv=0;n.yaw+=wrap(Math.atan2(t.x-n.x,t.z-n.z)-n.yaw)*Math.min(1,dt*4);return true}
  if(n.sp==null||n.sp<0){n.sp=bosSiper(n,0);if(n.sp<0)return true;SIPER[n.sp].n=n.id;n.md=0;n.kt=0;n.path=null}
  const s=SIPER[n.sp],wy=Math.atan2(t.x-n.x,t.z-n.z),dn=(a,k)=>{n.yaw=wrap(n.yaw+clamp(wrap(a-n.yaw),-dt*k,dt*k))};
  if(n.md===0){ // sipere koş
    n.cr=0;n.aim=0;const d=Math.hypot(s.x-n.x,s.z-n.z);if(d<.55){n.md=1;n.t1=.8+R()*2.6;n.path=null;n.mv=0;return true}if(!n.path){n.kt+=dt;go(n,s.x,s.z);if(!n.path&&n.kt>2.5){s.n=0;n.sp=null}}walk(n,dt,5.3,null);if(!n.path)n.mv=0;if((n.kt2=(n.kt2||0)+dt)>14){n.kt2=0;s.n=0;n.sp=null}return true}
  n.kt2=0;n.t1-=dt*(g.M&&g.M.c<4?1.7:1);
  if(n.md===1){n.mv=0;n.cr=1;n.pitch=0;dn(wy,5);if(n.rel>0){n.rel-=dt;if(n.rel<=0)n.mag=D.mag}if(n.t1<=0){if(n.mag<=0){if(!(n.rel>0)){n.rel=2;n.rf=!n.rf}n.t1=.3;return true}if(n.snp<2&&R()<.24){const e=n.sp;n.sp=bosSiper(n,1);if(n.sp<0)n.sp=e;else{s.n=0;SIPER[n.sp].n=n.id;n.md=0;n.kt=0;return true}}n.md=2;n.t1=n.snp>1?2.6+R()*.8:1.3+R()*1.7;n.bt=n.snp>1?1.7+R()*.4:.35+R()*.5;n.atis=0}return true}
  // bak ve sık
  if(!s.al){const d=Math.hypot(s.px-n.x,s.pz-n.z);if(n.md===2&&d>.2){const k=Math.min(1,2.6*dt/d);n.x+=(s.px-n.x)*k;n.z+=(s.pz-n.z)*k;n.mv=2.6}else n.mv=0;if(n.md===3){const e=Math.hypot(s.x-n.x,s.z-n.z);if(e<.25){n.md=1;n.t1=1.4+R()*3;return true}const k=Math.min(1,3.4*dt/e);n.x+=(s.x-n.x)*k;n.z+=(s.z-n.z)*k;n.mv=3.4;n.cr=0;return true}}else n.mv=0;
  n.cr=0;dn(wy,7);n.pitch=damp(n.pitch,Math.atan2(t.y+(t.cr?.95:1.35)-1.45,t.d),9,dt);n.bt-=dt;
  if(n.bt<=0&&n.mag>0){n.mag--;n.shot=(n.shot+1)%91;const ac=city.solid.los(n.x,1.5,n.z,t.x,t.y+(t.cr?.95:1.40),t.z);
    if(n.snp>1){n.bt=9;if(ac&&R()<(t.v>1.2?.25:.50))dmgPlayer(t.id,30+R()*10,n.x,n.z);else if(ac)dmgPlayer(t.id,0,n.x,n.z);n.t1=Math.min(n.t1,.45)}
    else{n.atis++;n.bt=n.atis%4?60/D.rpm*1.3:.5+R()*.5;if(ac&&R()<.045*(t.v>1.2?.5:1))dmgPlayer(t.id,5+R()*4,n.x,n.z)}}
  if(n.t1<=0){if(s.al){n.md=1;n.t1=(n.snp>1?2.4:1.3)+R()*3.2}else n.md=3}return true}
// ---------- çelik yelek: gövdeden türetilir, iskelete bağlı
const YG={};let ym=null;const yMat=()=>{if(ym)return ym;ym=new THREE.MeshStandardMaterial({roughness:1,metalness:1,side:THREE.DoubleSide});ym.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float _k;varying float vK;varying vec3 vR;').replace('#include <begin_vertex>','#include <begin_vertex>\nvK=_k;vR=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying float vK;varying vec3 vR;float yh(vec2 p){p=fract(p*vec2(123.3,456.2));p+=dot(p,p+45.3);return fract(p.x*p.y);}float yn(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(yh(i),yh(i+vec2(1,0)),f.x),mix(yh(i+vec2(0,1)),yh(i+vec2(1,1)),f.x),f.y);}
float yKut(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}`)
  .replace('#include <map_fragment>',`if(vK<0.)discard;vec2 yp=vec2(vR.x,vR.y-1.235);float pl=yKut(yp,vec2(.142,.150),.030);float celik=smoothstep(.002,-.002,pl);float kum=yn(vR.xy*420.)*.5+yn(vR.zy*420.)*.5;
vec3 bez=vec3(.045,.050,.052)*(.75+.5*kum);float ms=fract((vR.y-1.0)/.042);float sr=step(vR.y,1.075)*step(.35,ms)*step(ms,.85);bez*=1.+sr*.55;bez*=smoothstep(0.,.10,vK)*.55+.45;
float cz=yn(vec2(vR.x*26.+vR.y*160.,vR.y*18.-vR.x*70.));float cz2=smoothstep(.72,.80,yn(vec2(vR.x*210.,vR.y*14.+vR.x*22.)));vec3 dem=vec3(.33,.35,.37)*(.72+.35*cz)+cz2*.16;dem*=1.-.35*smoothstep(.55,.8,yn(vR.xy*19.));float kn=smoothstep(-.016,-.004,pl);dem*=1.-.45*kn;
vec2 pv=abs(yp)-vec2(.118,.126);float pr=length(pv);dem=mix(dem,vec3(.16),smoothstep(.010,.007,pr));dem=mix(dem,vec3(.62),smoothstep(.0055,.0035,pr));diffuseColor.rgb=mix(bez,dem,celik);`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.92,.34+.25*cz,celik);').replace('#include <metalnessmap_fragment>','float metalnessFactor=celik*.88;')};ym.customProgramCacheKey=()=>'yelek1';return ym};
function yelekGeo(kind){if(YG[kind])return YG[kind];const L=LIB[kind],s=L.geo[Math.min(1,L.geo.length-1)],p=s.attributes.position,n=s.attributes.normal,j=s.attributes.skinIndex,w=s.attributes.skinWeight,ix=s.index.array,H=L.H,N=p.count,k=new Float32Array(N),ps=new Float32Array(N*3),b=L.names,gv=new Set(['chest','spine','hips','neck'].map(q=>b.indexOf(q)));
  const f=1.8/H; // ölçüler 1.80 boya göre
  let zo=0,zi=0;for(let i=0;i<N;i++){const y=p.getY(i)*f,x=Math.abs(p.getX(i)*f);if(y>1.15&&y<1.3&&x<.08){zo=Math.max(zo,p.getZ(i));zi=Math.min(zi,p.getZ(i))}}const zc=(zo+zi)/2;
  for(let i=0;i<N;i++){const x=p.getX(i)*f,y=p.getY(i)*f,z=p.getZ(i),ax=Math.abs(x);let g0=0;for(let q=0;q<4;q++)if(gv.has(j.getComponent(i,q)))g0+=w.getComponent(i,q);
    const alt=(y-.985)/.05,on=z>zc,ys=on?1.405:1.440,boyun=(ax-.062)/.02,ust=ax<.075?(ys-y)/.03:Math.max((ys-y)/.03,Math.min(boyun,(.150-ax)/.02,(1.62-y)/.02)),kol=y>1.22?(.168-ax-Math.max(0,y-1.30)*.10)/.02:1;k[i]=Math.min(alt,ust,kol,(g0-.52)/.12,1);
    const pl=ss(.158,.128,ax)*ss(1.065,1.095,y)*ss(1.405,1.375,y),o=(.017+.016*pl)*H/1.8;ps[i*3]=p.getX(i)+n.getX(i)*o*(1-pl*.5);ps[i*3+1]=p.getY(i)+n.getY(i)*o*(1-pl);ps[i*3+2]=p.getZ(i)+n.getZ(i)*o*(1-pl)+(on?1:-1)*o*pl}
  // plakanın önü düz dursun
  for(let i=0;i<N;i++){const x=p.getX(i)*f,y=p.getY(i)*f,pl=ss(.158,.128,Math.abs(x))*ss(1.065,1.095,y)*ss(1.405,1.375,y);if(pl>0&&k[i]>0){const on=p.getZ(i)>zc,h=on?zo+.030:zi-.026;ps[i*3+2]=ps[i*3+2]*(1-pl*.55)+(h-(on?1:-1)*x*x*1.2)*pl*.55}}
  const I=[];for(let i=0;i<ix.length;i+=3)if(k[ix[i]]>-1&&k[ix[i+1]]>-1&&k[ix[i+2]]>-1&&(k[ix[i]]>0||k[ix[i+1]]>0||k[ix[i+2]]>0))I.push(ix[i],ix[i+1],ix[i+2]);
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(ps,3));G.setAttribute('normal',n);G.setAttribute('skinIndex',j);G.setAttribute('skinWeight',w);G.setAttribute('_k',new THREE.BufferAttribute(k,1));G.setIndex(I);return YG[kind]=G}
export function yelekGiy(a){const m=new THREE.SkinnedMesh(yelekGeo(a.kind),yMat());m.bind(a.skel,new THREE.Matrix4());m.frustumCulled=false;m.receiveShadow=true;a.group.add(m);a.yel=m}
// ---------- dürbün parlaması: nişan alan keskin nişancı
let pt=null;const pTex=()=>{if(!pt){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),q=x.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.12,'rgba(255,250,235,.85)');q.addColorStop(.4,'rgba(255,225,170,.16)');q.addColorStop(1,'rgba(255,210,150,0)');x.fillStyle=q;x.fillRect(0,0,128,128);x.globalCompositeOperation='lighter';for(const[w,h]of[[128,3],[3,128]]){const r=x.createLinearGradient(w>9?0:64,w>9?64:0,w>9?128:64,w>9?64:128);r.addColorStop(0,'rgba(255,240,210,0)');r.addColorStop(.5,'rgba(255,245,225,.9)');r.addColorStop(1,'rgba(255,240,210,0)');x.fillStyle=r;x.fillRect(64-w/2,64-h/2,w,h)}pt=new THREE.CanvasTexture(c);pt.colorSpace=THREE.SRGBColorSpace}return pt};
export function parla(n,a,dt){const on=!n.dead&&n.aim&&!n.cr&&n.st;n.pr=on?Math.min(1,(n.pr||0)+dt/1.5):Math.max(0,(n.pr||0)-dt*5);if(!a.prl){if(n.pr<=0)return;a.prl=new THREE.Sprite(new THREE.SpriteMaterial({map:pTex(),color:new THREE.Color(5,4.4,3.4),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false}));a.prl.position.set(.02,1.52,.42);a.group.add(a.prl)}const c=g.gfx.cam,d=c.position.distanceTo(a.group.position),e=(.35+.65*n.pr*n.pr)*(.85+.15*Math.sin(g.time*23+n.id));a.prl.visible=n.pr>.02;const s=Math.max(.35,d*.030)*e*Math.min(1,.45+c.fov/70);a.prl.scale.set(s,s,1);a.prl.material.opacity=Math.min(1,n.pr*2);if(on&&!n.prs&&d<190&&P.kule){n.prs=1;play('ric',{g:.12,r:2.2})}if(!on)n.prs=0}

// ---------- görev akışı: dalgalar (kurucu), tüfek ve boş kule kontrolü (herkes)
let ver=0,degis=0,bos=0;const SGK='sonhesap';
export function stepSantiye(dt){const M=g.M&&g.M.def.id===SGK?g.M:null;
  if(!M){if(P.odn&&(bos+=dt)>6){bos=0;tufekBit(false)}return}bos=0;const s=M.s;
  if((s===1||s===2)&&ver!==M.ep&&Math.hypot(P.x-KULE.x,P.z-KULE.z)<70&&!P.dead){ver=M.ep;tufekVer()}
  if(s>=3&&ver===M.ep&&degis!==M.ep&&!P.kule&&!P.dead){degis=M.ep;tufekDegis()}
  if(!g.host||s>2)return;let al=0,L=[];for(const n of g.npcs.values())if(n.snp){L.push(n);if(n.dead||n.st>0)al=1}
  if(s>0&&!g.nav.in(SNT.x,SNT.z)&&L.length)g.nav.build(SNT.x,SNT.z,64);
  if(!al&&s>0)for(const q of g.noise)if(g.time-q[3]<.5&&Math.hypot(q[0]-KULE.x,q[1]-KULE.z)<25)al=1;
  if(al)for(const n of L)if(!n.dead&&n.st===0){n.st=1;n.react=.15+R()*1.1;n.seen=g.time;n.path=null}}
