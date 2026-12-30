// Öz Çekmeköy Oto Galeri: açık alan, sergideki arabalar, alım, satım, takas
import {SADE} from './hafif.js';import * as THREE from 'three';import {yer,kalem} from './ozel.js';
const PI=Math.PI,X0=433.27,Z0=7.70,UX=.955,UZ=.297;
export const GL={x:X0,z:Z0,ux:UX,uz:UZ,yaw:Math.atan2(-UZ,UX),W:40,G:13,O:13,ic(X,Z,m=0){const a=(X-X0)*UX+(Z-Z0)*UZ,d=-(X-X0)*UZ+(Z-Z0)*UX;return Math.abs(a)<20+m&&d>-13-m&&d<13+m}};
// sergi yerleri: [araba, a, d, dönüş]
export const SER=[['yigit',-17.2,7.6,0],['zipkin',-13.1,7.6,0],['pera',-9.0,7.6,0],['toran',-4.9,7.6,0],['makam',4.6,7.6,0],['emektar',8.6,7.6,0],['poyraz',12.7,7.6,0],['boran',16.8,7.6,0],['kara',-16.6,-5.6,.35],['ates',-11.4,-6.2,.35],['sultan',-5.0,-6.6,.45]];
export function galeriHazir(D,sil){sil(D,(x,z,n)=>x>400&&x<466&&z>-25&&z<40&&GL.ic(x,z,n==='trees'?2.6:n==='cars'?4:3.2))}
const B0=[8.0,-9.3,18,6.2]; // ofis: a, d, genişlik, derinlik
export function galeriKur(city,mats,Buf){const S=city.solid,root=new THREE.Group();city.root.add(root);let sd=5;const R=()=>{sd=Math.imul(sd^sd>>>13,0x5bd1e995)+77|0;return(sd>>>0)/4294967296};
  const B=new Buf(),F=kalem(B,GL),k=(a,d,w,dd,h,y=-.1)=>{const p=yer(GL,a,d);S.box(p.x,p.z,w,dd,GL.yaw,y,h,6)};
  const BT=[11,0,205,0],BO=[0,40,130,0],DZ=[0,0,215,0],MT=[0,108,85,0],SV=[6,0,225,0],CM=[0,108,14,0],IS=[0,0,200,2],DK=[.05,.05,.055],AH=[8,0,150,0];
  // zemin: açık beton karolar, park çizgileri, rampa
  for(let i=0;i<20;i++)for(let j=0;j<13;j++){const a=-20+i*2,d=-13+j*2,v=.66+R()*.06;F.q([[a,.02,d+2],[a+2,.02,d+2],[a+2,.02,d],[a,.02,d]],[0,1,0],[v,v*.99,v*.965],BT)}
  F.q([[-3.6,.021,15.6],[3.6,.021,15.6],[3.6,.021,13],[-3.6,.021,13]],[0,1,0],[.52,.52,.52],BT);
  for(const a of[-19.3,-15.15,-11.05,-6.9,6.5,10.65,14.75,18.9])F(a,.022,7.6,.10,.004,5,[.92,.90,.84],DZ,16);
  for(let i=0;i<14;i++){const a=-17+R()*34,d=-3+R()*14,r=.2+R()*.5,v=.2+R()*.15,P=[];for(let j=0;j<8;j++){const g=j/8*2*PI,q=r*(.6+R()*.5);P.push([a+Math.cos(g)*q,.0245,d+Math.sin(g)*q])}for(let j=0;j<8;j++)F.q([[a,.0245,d],P[j],P[(j+1)%8],P[(j+1)%8]],[0,1,0],[v,v,v],[11,0,130,0])}
  // sultan için yuvarlak podyum
  {const n=40,a=-5,d=-6.6,r=3.35,y=.20;for(let i=0;i<n;i++){const g=i/n*2*PI,h=(i+1)/n*2*PI,p=(q,t,Y)=>[a+Math.cos(t)*q,Y,d+Math.sin(t)*q];F.q([[a,y,d],p(r,h,y),p(r,g,y),p(r,g,y)],[0,1,0],[.12,.12,.13],[0,60,60,0]);F.q([p(r,g,.0),p(r,h,.0),p(r,h,y),p(r,g,y)],[Math.cos((g+h)/2),0,Math.sin((g+h)/2)],[.82,.62,.22],MT);F.q([p(r+.05,g,.03),p(r+.05,h,.03),p(r+.05,h,.07),p(r+.05,g,.07)],[Math.cos((g+h)/2),0,Math.sin((g+h)/2)],[1,.78,.42],IS)}}
  // ofis: cam cephe, içi görünür
  const [oa,od,ow,oh]=B0,on=od+oh/2,H=3.5;
  F(oa,.0,od,ow+.3,.14,oh+.3,[.70,.69,.66],BT);F(oa,.14,od-oh/2+.1,ow,H,.2,[.90,.88,.83],SV);k(oa,od-oh/2+.1,ow,.2,H);for(const s of[-1,1]){F(oa+s*(ow/2-.1),.14,od,.2,H,oh,[.90,.88,.83],SV);k(oa+s*(ow/2-.1),od,.2,oh,H)}
  F(oa,H+.14,od+.4,ow+1.1,.32,oh+2.0,[.13,.14,.15],BO);F(oa,H+.10,od+.4,ow+.7,.05,oh+1.6,[.88,.86,.82],SV,32);F(oa,.142,od,ow-.4,.012,oh-.4,[.82,.80,.76],[9,0,60,0],16);
  for(let i=0;i<=7;i++){const a=oa-ow/2+.1+i*(ow-.2)/7;F(a,.14,on-.05,.09,H,.12,[.10,.10,.11],BO)}F(oa,.14,on-.05,ow,.12,.12,DK,BO);F(oa,H-.02,on-.05,ow,.16,.12,DK,BO);F(oa,2.45,on-.05,ow,.07,.10,DK,BO);k(oa,on-.05,ow,.12,H);
  F(oa-1.27,1.05,on+.03,.04,.5,.05,[.8,.8,.82],MT);
  // iç: masa, koltuk, dosya dolabı, kupa rafı, lamba
  F(oa+3.6,.15,od-.5,2.3,.74,.95,[.34,.21,.13],AH);F(oa+3.6,.89,od-.5,2.42,.05,1.05,[.18,.11,.07],AH);F(oa+3.3,.94,od-.55,.5,.32,.04,DK);F(oa+3.6,.15,od-1.7,.62,.45,.6,DK,[12,0,200,0]);F(oa+3.6,.6,od-1.97,.62,.75,.12,DK,[12,0,200,0]);
  for(const e of[-3.9,-1.9]){F(oa+e,.15,od-1.5,1.7,.42,.85,[.36,.12,.09],[0,30,90,0]);F(oa+e,.57,od-1.85,1.7,.45,.18,[.36,.12,.09],[0,30,90,0])}F(oa-2.9,.15,od+.1,1.1,.4,.6,[.36,.24,.15],AH);
  F(oa+7.2,.15,od-1.9,1.6,1.95,.45,[.42,.45,.47],BO);for(let i=0;i<4;i++)F(oa+7.2,.35+i*.46,od-1.66,1.4,.38,.02,[.52,.55,.57],BO);for(let i=0;i<5;i++)F(oa-7.4+i*.42,1.75,od-oh/2+.35,.14,.22+.06*(i%3),.14,[.85,.64,.22],MT);F(oa-6.5,1.70,od-oh/2+.35,2.4,.05,.3,[.35,.22,.13],AH);
  for(const e of[-5.5,0,5.5])F(oa+e,H-.02,od,1.5,.05,.3,[1,.96,.88],IS);
  // çevre: alçak duvar, tel örgü, bayrak direkleri, ampul ipi
  for(const s of[-1,1]){F(s*19.85,0,0,.3,.55,26,[.78,.76,.71],SV);k(s*19.85,0,.3,26,1.6);for(let i=0;i<14;i++)F(s*19.85,.55,-13+i*2,.05,1.1,.05,[.3,.32,.34],BO);for(const y of[.8,1.2,1.6])F(s*19.85,y,0,.025,.025,26,[.55,.58,.6],MT)}F(0,0,-12.9,40,2.2,.22,[.80,.78,.73],SV);k(0,-12.9,40,.22,2.2);
  for(const s of[-1,1]){F(s*11.9,0,12.8,15.6,.45,.28,[.78,.76,.71],SV);k(s*11.9,12.8,15.6,.28,1.0);F(s*11.9,.45,12.8,15.6,.06,.34,[.55,.12,.09],BO)}
  const FC=[[.80,.08,.07],[.95,.93,.90],[.10,.26,.55],[.95,.75,.10]];const DR=[-19.4,-10,-3.9,3.9,10,19.4];DR.forEach((a,i)=>{F.cub(a,0,12.8,a,5.2,12.8,.045,[.82,.83,.85],MT);k(a,12.8,.12,.12,5);const c=FC[i%4];F.q([[a+.05,5.1,12.8],[a+1.15,4.95,12.95],[a+1.1,4.35,12.95],[a+.05,4.45,12.8]],[-.1,0,1],c,[0,0,230,0]);F.q([[a+.05,5.1,12.795],[a+1.15,4.95,12.945],[a+1.1,4.35,12.945],[a+.05,4.45,12.795]],[.1,0,-1],c,[0,0,230,0])});
  GL.isik=[];for(const [a0,d0,a1,d1]of[[-19.4,12.8,-16,-12.4],[-3.9,12.8,-1,-6.1],[3.9,12.8,2,-6.1],[19.4,12.8,16.5,-6.1],[-10,12.8,-9,-12.4],[10,12.8,9.5,-6.1]]){let o=null;const n=SADE?9:16;for(let i=0;i<=n;i++){const t=i/n,q=[a0+(a1-a0)*t,4.7-1.5*4*t*(1-t)*.55,d0+(d1-d0)*t];if(o){F.cub(...o,...q,.008,DK);if(i%2)F(q[0],q[1]-.10,q[2],.07,.09,.07,[1,.80,.46],IS)}o=q}}
  // araba altı fiyat levhaları için ayak
  for(const[,a,d,y]of SER){const s=Math.sin(y),c=Math.cos(y),pa=a-s*3.0-1.15*c,pd=d+c*3.0-1.15*s;F.cub(pa,0,pd,pa,.72,pd,.02,[.3,.3,.32],MT);F(pa,0,pd,.3,.03,.3,DK)}
  // totem
  F(-5.6,0,12.1,.9,.3,.5,[.3,.3,.3],BT);F(-5.6,.3,12.1,.22,3.6,.22,[.12,.12,.13],BO);k(-5.6,12.1,.5,.4,3.8);
  const m=new THREE.Mesh(B.geo(),mats.obj);m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;root.add(m);
  // cam cephe
  {const g=new THREE.Mesh(new THREE.PlaneGeometry(ow-.2,H-.1),new THREE.MeshStandardMaterial({color:'#9fc0c8',transparent:true,opacity:.18,roughness:.04,metalness:.2,depthWrite:false,side:THREE.DoubleSide})),p=yer(GL,oa,on-.05);g.position.set(p.x,.14+H/2,p.z);g.rotation.y=GL.yaw;root.add(g)}
  // yazılar tek dokuda
  const c=document.createElement('canvas');c.width=1024;c.height=1024;const x=c.getContext('2d'),pn=[],yz=(X,Y,W,H1,bg,fg,L)=>{x.fillStyle=bg;x.fillRect(X,Y,W,H1);x.strokeStyle=fg;x.lineWidth=4;x.globalAlpha=.5;x.strokeRect(X+6,Y+6,W-12,H1-12);x.globalAlpha=1;x.textAlign='center';x.textBaseline='middle';for(const[t,s,y,cl,ag]of L){x.fillStyle=cl||fg;let f=s;x.font=`${ag||800} ${f}px "Saira Extra Condensed",sans-serif`;const w=x.measureText(t).width;if(w>W-30){f*=(W-30)/w;x.font=`${ag||800} ${f}px "Saira Extra Condensed",sans-serif`}x.fillText(t,X+W/2,Y+y)}};
  yz(0,0,1024,150,'#8f1414','#ffffff',[['ÖZ ÇEKMEKÖY OTO GALERİ',112,68],['ALIM · SATIM · TAKAS',34,132,'#ffd76a']]);
  yz(0,150,512,300,'#14171a','#ffd21f',[['OTO GALERİ',104,78],['ALIM SATIM',62,160,'#fff'],['TAKAS YAPILIR',62,226,'#fff']]);
  const lev=(X,Y,W,H1,a,y,d,w,h,ya=0)=>pn.push([X,Y,W,H1,a,y,d,w,h,ya]);lev(0,0,1024,150,oa,H+.86,on+1.45,13.6,2.0*.98);lev(0,150,512,300,-5.6,3.25,12.24,2.3,1.35);lev(0,150,512,300,-5.6,3.25,11.96,2.3,1.35,PI);
  GL.etiket=(CARS,fy)=>{SER.forEach(([kk],i)=>{const X=(i%3)*341,Y=460+Math.floor(i/3)*180;yz(X,Y,336,176,'#f4f1e6','#1a1a1a',[[CARS[kk].name,50,42],[CARS[kk].tr,24,80,'#555',600],[fy(CARS[kk].price),62,130,'#b3130f']])});if(t)t.needsUpdate=true};
  SER.forEach(([,a,d,y],i)=>{const s=Math.sin(y),q=Math.cos(y);lev((i%3)*341,460+Math.floor(i/3)*180,336,176,a-s*3.0-1.15*q,.95,d+q*3.0-1.15*s,.92,.5,y)});
  let t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;{const p=[],n=[],u=[],ix=[];for(const[X,Y,W,H1,a,y,d,w,h,ya]of pn){const yw=GL.yaw+ya,q=yer(GL,a,d),b=p.length/3,cx=Math.cos(yw),sx=Math.sin(yw);for(const[i,j]of[[-1,1],[1,1],[1,-1],[-1,-1]]){p.push(q.x+cx*i*w/2+sx*.012,y+j*h/2,q.z-sx*i*w/2+cx*.012);n.push(sx,0,cx);u.push((X+(i+1)/2*W)/1024,1-(Y+(1-j)/2*H1)/1024)}ix.push(b,b+2,b+1,b,b+3,b+2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);const q=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:t,roughness:.5,side:THREE.DoubleSide,emissiveMap:t,emissive:'#ffffff',emissiveIntensity:.3}));root.add(q)}
  // levhanın arkası
  {const B2=new Buf(),F2=kalem(B2,GL);F2(oa,H-.16,on+1.38,13.8,2.05,.10,DK,BO);SER.forEach(([,a,d,y])=>{});const q=new THREE.Mesh(B2.geo(),mats.obj);q.castShadow=true;root.add(q)}
  root.traverse(o=>o.updateMatrixWorld(true))}
