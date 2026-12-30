// Dünya malzemeleri: katmanlı doku dizisi, cephe gölgelendiricisi
import {DENIZ_GLSL} from './deniz.js';
import * as THREE from 'three';import {HAF,ORT,SADE,sade} from './hafif.js';
export const LAYERS=['','asf','kal','top','cim','sah','siva','kir','ahsap','fayans','tugla','beton','hali'];
const SC=[1,1/4,1/2,1/6,1/3,1/3,1/3,1/2,1/2,1/2,1/2,1/4,1/2];
export const TEX={};
export async function loadTex(R){
  const S=HAF?256:512,N=LAYERS.length,c=new Uint8Array(S*S*4*N).fill(255),n=new Uint8Array(S*S*4*N);
  for(let i=0;i<n.length;i+=4){n[i]=128;n[i+1]=128;n[i+2]=255;n[i+3]=255}
  const cv=document.createElement('canvas');cv.width=cv.height=S;const x=cv.getContext('2d',{willReadFrequently:true});
  const img=u=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>j(new Error(u));i.src=u});
  const L=await Promise.all(LAYERS.map((k,i)=>i?Promise.all([img(`data/t_${k}_c.jpg`),img(`data/t_${k}_n.jpg`)]):null));
  L.forEach((p,i)=>{if(!p)return;x.drawImage(p[0],0,0,S,S);c.set(x.getImageData(0,0,S,S).data,i*S*S*4);x.drawImage(p[1],0,0,S,S);n.set(x.getImageData(0,0,S,S).data,i*S*S*4)});
  if(SADE)for(let i=3;i<n.length;i+=4)n[i]=255;else try{const y=await img('data/t_yuk.webp'),p=document.createElement('canvas');p.width=S*2;p.height=S;const q=p.getContext('2d',{willReadFrequently:true});
    for(let i=1;i<N;i++){q.drawImage(y,0,(i-1)*S,S*2,S,0,0,S*2,S);const d=q.getImageData(0,0,S*2,S).data,o=i*S*S*4;for(let v=0;v<S;v++)for(let u=0;u<S;u++){const k=o+(v*S+u)*4+3;n[k]=d[(v*S*2+u)*4];c[k]=d[(v*S*2+u+S)*4]}}}catch(e){for(let i=3;i<n.length;i+=4)n[i]=255}
  const mk=(d,srgb)=>{const t=new THREE.DataArrayTexture(d,S,S,N);t.format=THREE.RGBAFormat;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=Math.min(HAF?2:ORT?4:8,R.capabilities.getMaxAnisotropy());if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t};
  TEX.c=mk(c,true);TEX.n=mk(n,false);
  const T=new THREE.TextureLoader();G.sky.value=await T.loadAsync('data/t_gok.jpg');G.sky.value.generateMipmaps=false;G.sky.value.minFilter=THREE.LinearFilter;G.sky.value.flipY=false;TEX.leaf=await T.loadAsync('data/t_yap.png');TEX.leaf.colorSpace=THREE.SRGBColorSpace;TEX.sign=await T.loadAsync('data/t_tabela.jpg');TEX.sign.colorSpace=THREE.SRGBColorSpace;TEX.sign.anisotropy=8;
}
export const G={night:{value:0},lm:{value:1.15},time:{value:0},wet:{value:0},rain:{value:0},sky:{value:null},ext:{value:new THREE.Vector2(1,1)},bnc:{value:new THREE.Color(0,0,0)},det:{value:2},sunW:{value:new THREE.Vector3(0,1,0)}};
// Sokak arası loşluğu + karşı duvardan seken ışık: haritadan gökyüzü açıklığı okunur
const SKYF=`uniform sampler2D tSky;uniform vec2 uExt;uniform vec3 uBnc;float skyV(vec3 w){vec2 q=texture2D(tSky,vec2(w.x/uExt.x*.5+.5,w.z/uExt.y*.5+.5)).rg;return mix(q.r,1.,smoothstep(0.,1.,clamp(w.y/(q.g*40.+2.),0.,1.)));}`;
export function skyHook(s,out=0.){Object.assign(s.uniforms,{tSky:G.sky,uExt:G.ext,uBnc:G.bnc});
  if(HAF){/* en hafif: yansıma yönü hesaplanmaz */s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+SKYF).replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
{float sv=skyV(cameraPosition-vViewPosition*mat3(viewMatrix));iblIrradiance=iblIrradiance*(.10+.9*sv*(.35*sv+.65))+uBnc*(1.-sv)*.88;radiance*=.32+.68*sv;}`);return}
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+SKYF).replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
{vec3 wq=cameraPosition-vViewPosition*mat3(viewMatrix);vec3 nq=geometryNormal*mat3(viewMatrix);float sv=skyV(wq+nq*${out.toFixed(1)});float up=nq.y*.5+.5;
float k=mix(sv*sv*.35+sv*.65,1.,.10);iblIrradiance*=k;iblIrradiance+=uBnc*(1.-sv)*(1.25-.75*up);
vec3 rq=reflect(-geometryViewDir,geometryNormal)*mat3(viewMatrix);radiance*=mix(.30+.25*sv,1.,smoothstep(-.02,.42+.5*(1.-sv),rq.y));
#ifdef USE_CLEARCOAT
clearcoatRadiance*=mix(.30+.25*sv,1.,smoothstep(-.02,.42+.5*(1.-sv),rq.y));
#endif
}`)} // ortak
const NOISE=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`;
// yüzey ayrıntısı: Voronoi kenarından çatlak (mesafe, yön)
const CATLAK=`vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
vec3 vor(vec2 x){vec2 n=floor(x),f=x-n,mg=vec2(0.),mr=vec2(0.),e0=vec2(0.);float md=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),r=g+h22(n+g)-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}md=8.;
for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=mg+vec2(i,j),r=g+h22(n+g)-f,k=r-mr;if(dot(k,k)>1e-5){k=normalize(k);float d=dot(.5*(mr+r),k);if(d<md){md=d;e0=k;}}}return vec3(md,e0);}`;
// k: x katman, y metal, z pürüz, w bayrak (1 boya, 2 ışık) — lightmap isteğe bağlı
export function worldMaterial({lm=null,ground=false,paint=null,inst=false,side,deniz=0}={}){
  const m=new THREE.MeshStandardMaterial({vertexColors:!ground,metalness:1,roughness:1,...(side?{side}:{})});
  if(lm){m.lightMap=lm;m.lightMapIntensity=0}
  m.defines={...(ground?{GROUND:1}:{}),...(lm?{LMAP:1}:{}),...(inst?{INSTP:1}:{}),...(deniz?{SEAOK:1}:{})};
  const uP=m.userData.paint={value:new THREE.Color(paint||'#fff')};
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{tC:{value:TEX.c},tN:{value:TEX.n},uPaint:uP,uNight:G.night,uLm:G.lm,uWet:G.wet,uRain:G.rain,uTm:G.time,uDet:G.det,uSunW:G.sunW});
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
attribute vec4 _k;flat varying vec4 vK;varying vec3 vBp,vBn;varying vec3 vPt;
#ifdef INSTP
attribute vec3 aPaint;
#endif`).replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
#ifdef GROUND
vBn=vec3(0,1,0);
#else
vBn=objectNormal;
#endif`).replace('#include <begin_vertex>',`#include <begin_vertex>
vK=_k;
#ifdef GROUND
vBp=(modelMatrix*vec4(position,1.)).xyz;
#else
vBp=position*length(modelMatrix[0].xyz);
#endif
vPt=vec3(1.);
#ifdef INSTP
vPt=aPaint;
#endif`);
    if(!ground)s.vertexShader=s.vertexShader.replace('#include <color_vertex>','vColor=vec4(pow(color.rgb,vec3(2.2)),1.);');
    const lay=ground?`float gl=vK.x;float ly=gl<.5?1.:gl<1.5?2.:gl<2.5?3.:gl<3.5?4.:gl<4.5?5.:11.;`:`float ly=vK.x;`;
    if(HAF||ORT&&ground){sade2(s,ground,lm,lay);return}
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
precision highp sampler2DArray;uniform sampler2DArray tC,tN;uniform vec3 uPaint;uniform float uNight,uLm,uWet,uRain,uTm,uDet;uniform vec3 uSunW;float gRel=1.,gCav=1.,gPas=0.;flat varying vec4 vK;float gWet,gPud;varying vec3 vBp,vBn,vPt;vec3 gNt;vec3 gAx;vec2 gUv;float gLy;
float gsc(float l){return l<1.5?.25:l<2.5?.5:l<3.5?.1667:l<5.5?.3333:l<6.5?.3333:l<10.5?.5:l<11.5?.25:.5;}
${NOISE}
${lm?'':CATLAK}`)
    .replace('#include <map_fragment>',`#include <map_fragment>
#if !defined(SEAOK)&&!defined(INSTP)
${DENIZ_GLSL}
#endif
${lay}
gLy=ly;gNt=vec3(0,0,1);vec3 an=abs(vBn);vec2 bu=an.y>an.x&&an.y>an.z?vBp.xz:an.x>an.z?vBp.zy:vBp.xy;gUv=bu*gsc(ly);
if(ly>.5){
#ifdef GROUND
vec3 wV=normalize(cameraPosition-vBp);float dst=length(cameraPosition-vBp);vec2 gP=vBp.xz,sN=vec2(0.);float yk=1.-smoothstep(10.,24.,dst);
if(uDet>1.5&&dst<24.&&!(gl>4.5&&gl<5.5)){vec2 dx=dFdx(gUv),dy=dFdy(gUv);float D=(gl<.5?.0065:gl<1.5?.020:gl<2.5?.055:gl<3.5?.045:.010)*gsc(ly)*yk;vec2 st=wV.xz/max(wV.y,.22)*D;float n=ceil(mix(14.,6.,wV.y)),L=1.,h=textureGrad(tN,vec3(gUv,ly),dx,dy).a,ph=h,s=1./n;vec2 u=gUv;
 for(int i=0;i<14;i++){if(h>=L||L<=0.)break;ph=h;L-=s;u-=st*s;h=textureGrad(tN,vec3(u,ly),dx,dy).a;}
 {float a=h-L,b=(L+s)-ph;float k=a/max(a+b,1e-4);u+=st*s*clamp(k,0.,1.);}
 gUv=u;
 if(dst<16.&&uSunW.y>.05){float h0=textureGrad(tN,vec3(u,ly),dx,dy).a,m=0.;vec2 q=uSunW.xz/max(uSunW.y,.18)*D;for(int i=1;i<6;i++){float t=float(i)*.17;m=max(m,textureGrad(tN,vec3(u+q*t*(1.-h0),ly),dx,dy).a-(h0+(1.-h0)*t)-.03);}gRel=1.-clamp(m*4.5,0.,.72)*(1.-smoothstep(9.,16.,dst))*(gl<.5?.45:1.);}}
#endif
vec4 tc4=texture(tC,vec3(gUv,ly));vec3 tc=tc4.rgb;if(uDet>.5)gCav=mix(1.,tc4.a,ly<1.5?.55:ly>5.5&&ly<6.5||ly>10.5&&ly<11.5?.35:.9);
#ifdef GROUND
float n1=vn(vBp.xz*.045),n2=vn(vBp.xz*.35),n3=vn(vBp.xz*1.7+3.);vec3 t2=texture(tC,vec3(gUv*.37+.31,ly)).rgb;tc=mix(tc,t2,.35);tc*=.78+.30*n1+.16*n2;gWet=0.;gPud=0.;
if(gl<.5){tc=tc*1.5+.010;
 float rep=smoothstep(.63,.645,vn(floor(vBp.xz*vec2(.31,.23)+vn(vBp.xz*.02)*3.)*1.7+.5));                    // yamalar
 if(uDet<.5)tc*=1.-.20*rep;tc*=1.-.30*smoothstep(.70,.92,vn(vBp.xz*.9+11.))*n1;                                        // yağ lekesi
 vec3 ck=texture(tC,vec3(vBp.xz*.093+.4,1.)).rgb;tc*=mix(1.,.62,smoothstep(.055,.025,ck.g)*.8);                 // geniş çatlaklar
 tc*=.93+.14*n3;tc+=vec3(.012,.010,.007)*smoothstep(.35,.8,n2);float cuk=0.;
 if(uDet>.5&&dst<70.){float ya=1.-smoothstep(38.,70.,dst),px=length(fwidth(vBp.xz))*.6;
  // yama: katranla çevrili, daha yeni ve koyu asfalt
  {vec2 id=floor(gP/11.),r=h22(id+3.7);if(r.x<.42){vec2 c0=(id+.5)*11.+(h22(id+9.1)-.5)*4.;float a=floor(r.y*6.)*.52;vec2 q=gP-c0;q=vec2(q.x*cos(a)+q.y*sin(a),q.y*cos(a)-q.x*sin(a));vec2 b=vec2(.8+1.7*fract(r.x*17.),.55+1.0*fract(r.y*23.));q+=(vn(gP*2.3)-.5)*.10;vec2 e=abs(q)-b;float d=max(e.x,e.y),ic=1.-smoothstep(-px,px,d),ek=1.-smoothstep(.028,.034+px,abs(d+.01));
   tc=mix(tc,tc*.66+.004,ic*ya);tc=mix(tc,vec3(.012),ek*ya*.9);gWet=max(gWet,ek*.35*ya);sN+=(e.x>e.y?vec2(sign(q.x),0.):vec2(0.,sign(q.y)))*ek*.25*ya;}}
  // uzun çatlak + timsah sırtı
  vec2 wp=gP+vec2(vn(gP*1.3),vn(gP*1.3+19.))*.55+vec2(vn(gP*6.),vn(gP*6.+7.))*.10;
  vec3 v1=vor(wp*.23);float w1=.0032*(.4+1.3*vn(gP*.8+3.)),m1=1.-smoothstep(w1,w1+.0022+px*.23,v1.x);m1*=smoothstep(.34,.50,vn(gP*.19+21.))*min(1.,w1/(px*.23+1e-4)+.25);
  float zn=smoothstep(.60,.72,vn(gP*.13+40.)*.8+vn(gP*.7)*.2);float m2=0.;vec3 v2=vec3(0.);if(zn>.01){v2=vor(wp*3.1);m2=(1.-smoothstep(.020,.040+px*3.1,v2.x))*zn*min(1.,.05/(px*3.1+1e-4));tc*=1.-.13*zn*h21(floor(wp*3.1)+v2.yz*0.);}
  float mc=max(m1,m2)*ya;tc*=1.-.80*mc;gCav*=1.-.5*mc;sN+=(v1.yz*m1+v2.yz*m2)*.55*ya;
  // çukur: kenarı kopmuş, dibinde çakıl
  {vec2 id=floor(gP/15.),r=h22(id+51.3);if(r.x<.34){vec2 c0=(id+.5)*15.+(h22(id+77.)-.5)*9.;float R0=.22+.42*r.y;vec2 q=gP-c0;if(dot(q,q)<2.5){vec2 of=uDet>1.5?wV.xz/max(wV.y,.25)*.045*yk:vec2(0.);float d0=length(q)-R0-(vn(gP*4.3)-.5)*.34;q-=of*(1.-smoothstep(-.12,0.,d0));float nz=(vn((c0+q)*4.3)-.5)*.34+(vn((c0+q)*17.)-.5)*.05,d=length(q)-R0-nz;cuk=(1.-smoothstep(-.02,.012+px,d))*ya;
    vec3 ck2=texture(tC,vec3((c0+q)*.55,1.)).rgb*1.9+vec3(.035,.028,.02);tc=mix(tc,ck2*(.62+.5*vn((c0+q)*31.)),cuk);float dv=smoothstep(-.17,.0,d)*cuk;sN-=normalize(q+1e-4)*dv*.9;gCav*=1.-.45*dv;gRel*=1.-.65*cuk*smoothstep(-.09,.0,d)*step(0.,dot(q,uSunW.xz));}}}
 }
 float lo=${SADE?'uWet<.01?0.:':''}vn(vBp.xz*.21+7.)*.48+vn(vBp.xz*.83+2.)*.30+vn(vBp.xz*3.1)*.15+(1.-dot(t2,vec3(.6)))*.07;gPud=smoothstep(.725-.20*uWet,.80-.16*uWet,lo)*step(.01,uWet);gPud=max(gPud,cuk*smoothstep(.10,.45,uWet));gWet=clamp(max(gWet,uWet*.55*(.5+n1))+gPud,0.,1.);}
else if(gl<1.5||gl>4.5){if(gl>1.5){tc=vec3(.34,.335,.32)*(.80+.35*n2)*(.85+.3*n3);if(gl>5.5)tc*=1.05;}else{tc*=.90+.2*n3;if(uDet>.5&&dst<60.){float ya=1.-smoothstep(30.,60.,dst);vec2 k=floor(gUv*5.);float r=h21(k+floor(gP*.02));tc*=1.+(h21(k+4.)-.5)*.24*ya;sN+=(h22(k+8.)-.5)*.10*step(.72,r)*ya;
 if(r>.90){vec3 v3=vor(gP*3.7+r*9.);float m=1.-smoothstep(.022,.045+length(fwidth(gP))*2.,v3.x);tc*=1.-.7*m*ya;sN+=v3.yz*m*.5*ya;gCav*=1.-.4*m*ya;}
 float yo=smoothstep(.62,.80,vn(gP*.55+13.))*(1.-smoothstep(.30,.62,texture(tN,vec3(gUv,ly)).a));tc=mix(tc,vec3(.055,.085,.028),yo*.75*ya);}}gWet=uWet*.45*(.4+n1);gPud=smoothstep(.80-.16*uWet,.88-.12*uWet,vn(vBp.xz*.3+5.))*step(.05,uWet)*.7;gWet=max(gWet,gPud);}
else if(gl<4.5){tc*=.85+.3*n3;if(uDet>.5&&gl<3.5){float kl=smoothstep(.56,.70,vn(gP*.17+61.)*.7+vn(gP*1.1)*.3);if(gl>2.5){vec3 tp=texture(tC,vec3(gP*.21,3.)).rgb;tc=mix(tc,mix(tp,vec3(.20,.155,.105),.45),kl*.8);tc=mix(tc,tc*vec3(1.35,1.22,.72),smoothstep(.45,.75,vn(gP*.31+7.))*.55);}else tc=mix(tc,vec3(.21,.165,.115)*(.7+.6*n3),kl*.5);}}
tc*=mix(1.,.52,gWet);tc*=mix(1.,gCav,.45);
diffuseColor.rgb=tc;
#else
diffuseColor.rgb*=tc;
#endif
gNt=texture(tN,vec3(gUv,ly)).xyz*2.-1.;
#ifdef GROUND
if(gl<.5${SADE?'&&dst<22.':''}){vec3 d2=texture(tN,vec3(gUv*2.7,ly)).xyz*2.-1.;gNt=normalize(vec3(gNt.xy*(uDet>.5?.40:.34)+d2.xy*(uDet>.5?.46:.30),gNt.z));}gNt=normalize(vec3(gNt.xy+sN,gNt.z));gNt=normalize(vec3(gNt.xy*(1.-gPud)*(1.-.45*gWet),gNt.z));
if(uRain>.02&&gWet>.25){vec2 rp=vec2(0.);for(int i=0;i<2;i++){vec2 q=vBp.xz*(i==0?2.6:3.7)+float(i)*17.3,c=floor(q);float h=h21(c+float(i)*5.),tt=fract(uTm*(1.1+h)+h*7.);vec2 o=fract(q)-.5-(vec2(h21(c+3.1),h21(c+7.7))-.5)*.5;float d=length(o),w=sin((d-tt*.42)*62.)*exp(-abs(d-tt*.42)*26.)*(1.-tt);rp+=o/(d+1e-3)*w*step(h21(c+floor(uTm*(1.1+h)+h*7.)),uRain);}gNt=normalize(vec3(gNt.xy+rp*.55*max(gPud,.35),gNt.z));}
#endif
}
#ifndef GROUND
${1?`if(vK.w>2.5){vec2 tn=normalize(vec2(-vBn.z,vBn.x)+1e-5);float t=dot(vBp.xz,tn);if(abs(fract(t/.16)-.5)*.16>.5*max(.024,1.15*fwidth(t)))discard;}
`:''}if(vK.w>.5&&vK.w<1.5)diffuseColor.rgb*=uPaint*vPt;
#if !defined(INSTP)&&!defined(LMAP)
if(uDet>.5&&ly<.5&&vBn.y>.95&&vK.y<1.&&abs(vK.z-190.)<.5){vec3 v=vor(vBp.xz*2.1+(vn(vBp.xz*3.)-.5)*.6);float y=vn(vBp.xz*.7+5.)*.45+vn(vBp.xz*5.1)*.33+vn(vBp.xz*23.)*.22;if(y<.36+.05*vn(vBp.xz*.11)||v.x<.012*step(.5,vn(vBp.xz*.4)))discard;diffuseColor.rgb*=.58+.5*smoothstep(.36,.62,y);}
#endif
#ifdef INSTP
if(uDet>.5&&vK.w<1.5){float t=smoothstep(.75,.12,vBp.y)*(.35+.65*vn(vBp.zy*vec2(3.1,5.3)+vPt.x*9.))+.22*smoothstep(.35,.8,vn(vBp.xz*2.3+vPt.y*7.))*step(.6,vBn.y);gPas=clamp(t,0.,1.)*.42;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.27,.235,.19),gPas);}
#elif !defined(LMAP)
if(uDet>.5&&ly<.5&&vK.y>110.&&vK.w<1.5){vec2 q=an.y>an.x&&an.y>an.z?vBp.xz:vec2(vBp.x+vBp.z,vBp.y);float r=vn(q*3.7)*.45+vn(q*vec2(17.,9.))*.35+vn(q*43.)*.20;gPas=smoothstep(.56,.66,r+.10*smoothstep(1.2,0.,vBp.y));diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.30,.13,.045),vec3(.13,.055,.03),vn(q*29.)),gPas*.88);}
if(uDet>.5&&ly>.5)diffuseColor.rgb*=mix(1.,gCav,.5);
#endif
#endif`)
    .replace('#include <roughnessmap_fragment>',ground?`float roughnessFactor=mix(gl<.5?.86:.94,.30,gWet*.85);roughnessFactor=mix(roughnessFactor,.05,gPud);`:`float roughnessFactor=clamp(vK.z/255.,.05,1.);if(gLy>8.5&&gLy<9.5)roughnessFactor=.22;if(gLy>7.5&&gLy<8.5)roughnessFactor=.42;roughnessFactor=mix(roughnessFactor,.88,gPas);`)
    .replace('#include <metalnessmap_fragment>',ground?'float metalnessFactor=0.;':'float metalnessFactor=vK.y/255.*(1.-gPas);')
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
if(gLy>.5){vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(gUv),s1=dFdy(gUv);vec3 Ng=normal;vec3 q1p=cross(q1,Ng),q0p=cross(Ng,q0);vec3 T_=q1p*s0.x+q0p*s1.x,B_=q1p*s0.y+q0p*s1.y;float dt_=max(dot(T_,T_),dot(B_,B_));float sc_=dt_==0.?0.:inversesqrt(dt_);normal=normalize(T_*gNt.x*sc_+B_*gNt.y*sc_+Ng*gNt.z);}`)
    .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
#ifndef GROUND
#ifdef INSTP
if(vK.w>1.5&&vK.w<2.5)totalEmissiveRadiance+=diffuseColor.rgb*.10;
#else
if(vK.w>1.5&&vK.w<2.5)totalEmissiveRadiance+=diffuseColor.rgb*1.7;
#endif
#endif`);
    if(ground)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
if(vK.x>4.5&&vK.x<5.5)normal=normalize(cross(dFdx(-vViewPosition),dFdy(-vViewPosition)));`).replace('#include <opaque_fragment>','#include <opaque_fragment>\ngl_FragColor.a=1.-max(gPud,gWet*.55)*.98;');
    if(!lm)skyHook(s,ground?0.:.8);
    if(!lm)s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nif(uDet>.5){reflectedLight.directDiffuse*=gRel*mix(1.,gCav,.35);reflectedLight.directSpecular*=gRel;reflectedLight.indirectDiffuse*=gCav;reflectedLight.indirectSpecular*=mix(1.,gCav,.7);}');
    if(lm)s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
iblIrradiance=vec3(0.);{vec3 lt=texture2D(lightMap,vLightMapUv).rgb;lt=lt*lt*4.;irradiance+=lt*3.14159*uLm;radiance*=clamp(dot(lt,vec3(.33))*1.5,0.,1.);}`);
  };
  if(ORT){const f=m.onBeforeCompile;m.onBeforeCompile=s=>{f(s);sade(s)}}
  m.customProgramCacheKey=()=>'w'+(lm?1:0)+(ground?1:0)+(inst?1:0);
  return m;
}
// Bina cephesi: pencere, denizlik, dükkân, sıva hepsi piksel gölgelendiricide; pencereler gerçekten girintili görünür
// hafif: tek doku, iki gürültü, normal haritası yok
function sade2(s,ground,lm,lay){s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
precision mediump sampler2DArray;uniform sampler2DArray tC;uniform vec3 uPaint;uniform float uNight,uLm,uWet;flat varying vec4 vK;varying vec3 vBp,vBn,vPt;float gWet=0.,gLy=0.;
float gsc(float l){return l<1.5?.25:l<2.5?.5:l<3.5?.1667:l<5.5?.3333:l<6.5?.3333:l<10.5?.5:l<11.5?.25:.5;}
${NOISE}`).replace('#include <map_fragment>',`
#if !defined(SEAOK)&&!defined(INSTP)
${DENIZ_GLSL}
#endif
${lay}
gLy=ly;vec3 an=abs(vBn);if(ly>.5){vec2 bu=an.y>an.x&&an.y>an.z?vBp.xz:an.x>an.z?vBp.zy:vBp.xy;vec3 tc=texture(tC,vec3(bu*gsc(ly),ly)).rgb;
#ifdef GROUND
float n1=vn(vBp.xz*.045),n2=vn(vBp.xz*.35);tc*=.78+.30*n1+.16*n2;if(gl<.5){float l=dot(tc,vec3(.3,.6,.1));tc=mix(vec3(l),tc,.35)*vec3(.94,.97,1.03)*.98+.004;}else if(gl<1.5)tc*=1.;else if(gl>4.5)tc=vec3(.34,.335,.32)*(.92+.30*n2);else tc*=1.;gWet=uWet*(gl<1.5?.5:.25)*(.4+n1);diffuseColor.rgb=tc*(1.-.48*gWet);
#else
diffuseColor.rgb*=tc;
#endif
}
#ifndef GROUND
if(vK.w>2.5){vec2 tn=normalize(vec2(-vBn.z,vBn.x)+1e-5);float t=dot(vBp.xz,tn);if(abs(fract(t/.16)-.5)*.16>.5*max(.024,1.15*fwidth(t)))discard;}
if(vK.w>.5&&vK.w<1.5)diffuseColor.rgb*=uPaint*vPt;
#endif`).replace('#include <roughnessmap_fragment>',ground?'float roughnessFactor=mix(.92,.30,gWet);':'float roughnessFactor=clamp(vK.z/255.,.05,1.);if(gLy>8.5&&gLy<9.5)roughnessFactor=.22;if(gLy>7.5&&gLy<8.5)roughnessFactor=.42;').replace('#include <metalnessmap_fragment>',ground?'float metalnessFactor=0.;':'float metalnessFactor=vK.y/255.;').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
#ifndef GROUND
if(vK.w>1.5&&vK.w<2.5)totalEmissiveRadiance+=diffuseColor.rgb*1.4;
#endif`);if(!lm)skyHook(s,ground?0.:.8);else s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
iblIrradiance=vec3(0.);{vec3 lt=texture2D(lightMap,vLightMapUv).rgb;lt=lt*lt*4.;irradiance+=lt*3.14159*uLm;radiance*=clamp(dot(lt,vec3(.33))*1.5,0.,1.);}`)}
export function facadeMaterial(){
  const m=new THREE.MeshStandardMaterial({vertexColors:true,metalness:0,roughness:.9});
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{tC:{value:TEX.c},tN:{value:TEX.n},uNight:G.night,uDet:G.det});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aW;attribute vec4 aS;varying vec4 vW;flat varying vec4 vS;varying vec3 vWp,vWn;')
    .replace('#include <begin_vertex>','#include <begin_vertex>\nvW=aW;vS=aS;vWp=(modelMatrix*vec4(position,1.)).xyz;vWn=normal;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
precision highp sampler2DArray;uniform sampler2DArray tC,tN;uniform float uNight,uDet;varying vec4 vW;flat varying vec4 vS;varying vec3 vWp,vWn;
float gRo,gGl;vec3 gN2,gEm;${NOISE}
${CATLAK}
float dkn(vec2 p,float sd){return vn(p*.42+sd*1.7)*.52+vn(p*1.9+sd)*.28+vn(p*7.3)*.13+vn(p*23.)*.07;}
float bx(vec2 p,vec2 a,vec2 b,vec2 w){vec2 q=smoothstep(a-w,a+w,p)*(1.-smoothstep(b-w,b+w,p));return q.x*q.y;}`)
    .replace('#include <map_fragment>',`
// vW: u(m), v(m), uzunluk, kat ; vS: tip, bayrak, tohum, zemin yük
float len=vW.z,kat=vW.w,fl=vS.y,sd=vS.z,g0=vS.w,kd=vS.x;vec2 p=vW.xy;vec2 fw=fwidth(p)*.75+1e-4;float far=smoothstep(.10,.55,max(fw.x,fw.y));
vec3 N0=normalize(vWn),T0=normalize(cross(vec3(0,1,0),N0));vec3 Vw=normalize(cameraPosition-vWp);vec3 vt=vec3(dot(Vw,T0),Vw.y,max(dot(Vw,N0),.08));
vec3 wall=diffuseColor.rgb;vec2 suv=vec2(p.x+sd*3.1,p.y)/3.;vec3 st=texture(tC,vec3(suv,6.)).rgb;gN2=texture(tN,vec3(suv*2.,6.)).xyz*2.-1.;
bool mh=kd>5.5;if(kd>3.5&&kd<4.5||fract(sd*.137)>.93){st=texture(tC,vec3(p/2.,10.)).rgb*1.5;gN2=texture(tN,vec3(p/2.,10.)).xyz*2.-1.;}
vec3 c=wall*st;gRo=.92;gGl=0.;gEm=vec3(0.);
float fh=3.;float v2=p.y-g0;float fi=floor(v2/fh);float ys=v2-fi*fh;
c*=1.-.16*(1.-far)*(smoothstep(.05,.0,abs(ys-.02)));                       // kat çizgisi
c*=mix(.62,1.,smoothstep(0.,1.6,p.y+vn(p*1.3)*.7))*(.88+.18*vn(p*.32+sd));{float ak=vn(vec2(p.x*4.3+sd,p.y*.22))*vn(vec2(p.x*1.1,p.y*.5+sd));c*=1.-.42*smoothstep(.34,.72,ak)*(.4+.6*fract(sd*.37));float tp=g0+kat*fh-p.y;c*=1.-.30*smoothstep(1.6,0.,tp+vn(vec2(p.x*2.7,sd))*1.3);float dk=vn(p*.55+sd*.7);c=mix(c,st*vec3(.50,.47,.43),smoothstep(.80,.84,dk)*step(.55,fract(sd*.61))*.75*step(uDet,.5));}  // alt kir
if(uDet>.5){float ds=length(vWp-cameraPosition),ag=fract(sd*.43),px=max(fw.x,fw.y);
 // dökülmüş boya: altında sıva, daha derinde tuğla; üst dudağı gölge düşürür
 float al=.09*smoothstep(1.9,.1,p.y),th=mix(.80,.585,ag*ag),q1=dkn(p,sd)+al,o1=smoothstep(th,th+.006+px*.35,q1);
 if(o1>0.||q1>th-.05){vec3 sv=texture(tC,vec3(p*.41,11.)).rgb*vec3(1.02,.98,.90)*.95,tg=texture(tC,vec3(p/1.6,10.)).rgb*1.25;float dp=smoothstep(th+.075,th+.085+px*.3,q1)*step(.35,fract(sd*.77));vec3 al2=mix(sv*(.75+.4*vn(p*11.)),tg,dp);
  c=mix(c,al2,o1);gN2=mix(gN2,mix(texture(tN,vec3(p*.41,11.)).xyz*2.-1.,texture(tN,vec3(p/1.6,10.)).xyz*2.-1.,dp)*vec3(1.6,1.6,1.),o1);
  if(ds<45.){float yk=1.-smoothstep(25.,45.,ds);float q2=dkn(p+vec2(.010,.016),sd)+al,o2=smoothstep(th,th+.006+px*.35,q2);c*=1.-.55*clamp(o1-o2,0.,1.)*yk;c*=1.+.35*clamp(o2-o1,0.,1.)*yk;gN2.xy+=vec2(o2-o1)*vec2(.4,.7)*yk;}}
 // kılcal çatlak
 if(ag>.38&&ds<40.){vec2 wq=p+vec2(vn(p*1.7+sd),vn(p*1.7+sd+9.))*.7+vn(p*9.)*.06;vec3 v=vor(wq*.31+sd);float w=.0016*(.5+vn(p*.9)),m=(1.-smoothstep(w,w+.0016+px*.31,v.x))*min(1.,w/(px*.31+1e-4)+.12)*smoothstep(.42,.6,vn(p*.37+sd*2.))*(1.-smoothstep(22.,40.,ds));c*=1.-.62*m;}
 // nem: yerden yükselen koyuluk
 float nm=smoothstep(1.3,.0,p.y-(vn(vec2(p.x*.9+sd,2.))-.4)*1.1)*(.35+.65*fract(sd*.19));c*=mix(vec3(1.),vec3(.70,.71,.66),nm*.75);}
if(v2<0.&&fl<2.5&&g0>3.2)c=mix(c,vec3(.30,.29,.28)*st,.55);
// pencere ızgarası
float n=max(1.,floor((len-1.)/(2.5+fract(sd*.31)*.9)));float cw=len/n;float ci=floor(p.x/cw);float xx=p.x-(ci+.5)*cw;
float ww=min(cw*.5-.28,.55+fract(sd*.71)*.40),y0=.92,y1=2.38;if(fl<.5){ww=min(ww,.5);y0=1.15;}
if(mh&&kat>1.5&&fract(sd*.29)<.66){vec2 tp=vec2(p.x,p.y-g0)/vec2(.24,.24);float tb=smoothstep(2.46,2.47,v2)*(1.-smoothstep(3.42,3.43,v2));vec2 tg=abs(fract(tp)-.5);float gr=1.-smoothstep(.44,.47,max(tg.x,tg.y));float th=fract(sd*.23);vec3 tk=th<.35?vec3(.80,.47,.08):th<.6?vec3(.72,.66,.52):th<.8?vec3(.16,.40,.42):vec3(.55,.16,.10);tk*=.86+.22*h21(floor(tp)+sd);tk=mix(vec3(.55,.52,.46),tk,mix(gr,.9,far));c=mix(c,tk*(.75+.3*st.r),tb);gRo=mix(gRo,.22,tb*gr);gN2=mix(gN2,vec3(0.,0.,1.),tb);}
bool kap=mh&&fl>.5&&fl<1.5&&len>4.&&fi<.5&&abs(ci-floor(n*.5))<.5;
if(kap&&p.y<g0+3.){vec2 q=vec2(xx,p.y);vec2 a=vec2(-.50,.08),b=vec2(.50,2.28);vec2 qs=q-vt.xy/vt.z*.14;float inn=bx(q,a,b,fw),fr2=bx(q,a-vec2(.09),b+vec2(.09),fw);c=mix(c,vec3(.78,.76,.70),fr2);float h=fract(sd*.77);vec3 dc=h<.3?vec3(.20,.11,.06):h<.55?vec3(.10,.24,.20):h<.8?vec3(.30,.07,.05):vec3(.12,.18,.30);vec2 pq=vec2(abs(qs.x)-.25,mod(qs.y-.2,1.02)-.51);float pn=smoothstep(.02,.0,abs(max(abs(pq.x)-.16,abs(pq.y)-.38)));dc*=1.-.45*pn;c=mix(c,dc*(.8+.25*vn(vec2(qs.x*30.,qs.y*3.))),inn);gRo=mix(gRo,.42,inn);gN2=mix(gN2,vec3(0.,0.,1.),inn);}
bool win=v2>=0.&&fi<kat&&fl<2.5&&len>2.2&&!kap;float isBalc=0.;
if(win){
 vec2 q=vec2(xx,ys);vec2 a=vec2(-ww,y0),b=vec2(ww,y1);float D=.17;vec2 qs=q-vt.xy/vt.z*D;
 float fr=bx(q,a-vec2(.07),b+vec2(.07),fw);c=mix(c,vec3(.86,.85,.82)*(.75+.25*st.r),fr*step(.35,fract(sd*.53)));
 float sl=bx(q,vec2(-ww-.12,y0-.09),vec2(ww+.12,y0),fw);c=mix(c,vec3(.72,.71,.68),sl);c*=1.-.25*bx(q,vec2(-ww-.12,y0-.35),vec2(ww+.12,y0-.09),fw+.03)*(.5+.5*vn(vec2(p.x*6.,1.)));
 if(uDet>.5&&fract(sd*.83)>.30){float dn=y0-.09-ys,sx=min(abs(xx-ww-.06),abs(xx+ww+.06)),r=h21(vec2(ci,fi)+sd);float pk=smoothstep(.10+.05*vn(vec2(p.x*9.,ys*2.)),.0,sx)*smoothstep(0.,.04,dn)*smoothstep(.75+r*.5,.05,dn)*step(.45,r);pk*=.45+.55*vn(vec2(p.x*38.,ys*3.+sd));c=mix(c,c*vec3(.62,.36,.20),pk*.85);}
 float inn=bx(q,a,b,fw);if(inn>.001){
  float g=bx(qs,a,b,fw);vec3 rev=vec3(.55,.53,.50)*(.55+.45*step(qs.y,a.y));
  float h=h21(vec2(ci+sd*7.,fi+sd));float mull=1.-smoothstep(.028,.028+fw.x,abs(qs.x))*1.;float frm=1.-bx(qs,a+vec2(.055),b-vec2(.055),fw);mull=max(mull,frm);
  // cam arkası: perde ve oda
  vec2 qr=q-vt.xy/vt.z*.55;float cur=h<.62?smoothstep(.0,.08,abs(qr.x)-ww*(.25+.5*fract(h*7.))):0.;vec3 room=vec3(.035,.038,.042)+.02*h;vec3 cu=mix(vec3(.62,.58,.50),vec3(.70,.70,.68),fract(h*13.))*(.72+.28*sin(qr.x*60.));if(h>.85)cur=step(qr.y,2.6)*.95;
  float lit=step(fract(h*31.7),mix(.10,.52,uNight));vec3 lc=mix(vec3(1.,.72,.38),vec3(.95,.95,1.),step(.8,fract(h*5.)));
  vec3 gl=mix(room,cu*.34,cur);gEm=lc*lit*(.25+cur*.55)*mix(.10,1.5,uNight)*g*(1.-mull)*inn;
  vec3 wc=mix(rev,mix(gl,vec3(.80,.80,.78),mull),g);float gg=g*(1.-mull);c=mix(c,wc,inn);gRo=mix(gRo,mix(.8,.06,gg),inn);gGl=gg*inn;gN2=mix(gN2,vec3(0.,0.,1.),inn);}
 }
// dükkân / giriş katı
if(v2<0.&&fl>1.5&&fl<2.5&&len>2.6){
 float m1=max(1.,floor(len/4.2));float bw=len/m1;float bi=floor(p.x/bw);float bxx=p.x-(bi+.5)*bw;float h=h21(vec2(bi+3.,sd));vec2 q=vec2(bxx,p.y);vec2 a=vec2(-bw*.5+.22,.35),b=vec2(bw*.5-.22,g0-.95);
 float D=.22;vec2 qs=q-vt.xy/vt.z*D;float inn=bx(q,a-vec2(0.,.3),b,fw);
 if(h<.22){float r=.5+.5*sin(p.y*70.);vec3 k=mix(vec3(.42,.44,.45),vec3(.30,.34,.38),fract(h*21.))*(.72+.28*mix(r,.5,far));if(uDet>.5){float ru=smoothstep(.50,.66,vn(vec2(q.x*2.3+sd,p.y*1.1))*.5+vn(q*vec2(11.,5.))*.35+vn(q*31.)*.15+.16*smoothstep(1.1,.2,p.y));k=mix(k,mix(vec3(.28,.12,.045),vec3(.12,.05,.03),vn(q*27.)),ru*.85);float cz=1.-smoothstep(.0,.006+fw.y,abs(fract(p.y*1.3+vn(vec2(q.x*.8,bi))*.5)-.5)*.77);k*=1.+.35*cz*step(.6,vn(vec2(q.x*3.,p.y*20.)));}c=mix(c,k,inn);gRo=mix(gRo,.5,inn);}
 else{float g=bx(qs,a,b,fw);float mu=1.-min(1.,smoothstep(.03,.03+fw.x,abs(mod(qs.x+bw*.5,bw/3.)-bw/6.)));mu=max(mu,1.-bx(qs,a+vec2(.05),b-vec2(.05),fw));
  vec2 qr=q-vt.xy/vt.z*1.5;float hz=b.y;
  // iç mekân: arka duvarda raflar, tavan ışığı, zemin
  float tp=h21(vec2(bi+9.3,sd*1.7)),fz=smoothstep(.03,.14,max(fw.x,fw.y));vec3 in_=vec3(.30,.27,.23),avg=vec3(.24,.20,.16);float lt=.50+.7*smoothstep(.2,hz,qr.y),lamp=step(hz-.12,qr.y)*step(qr.y,hz)*step(.5,fract(qr.x*.6));
  if(tp<.42){float rw=.47,ry=qr.y/rw,ri=floor(ry),rf=fract(ry),cs=.17+.15*h21(vec2(ri,sd)),px=qr.x/cs,pc=floor(px),pf=fract(px),h1=h21(vec2(pc+sd*3.,ri+bi*7.)),h2=h21(vec2(pc*1.7,ri+sd));
   vec3 pr=mix(vec3(.46,.17,.13),mix(vec3(.16,.27,.34),mix(vec3(.55,.47,.26),vec3(.52,.50,.46),step(.70,h1)),step(.48,h1)),step(.22,h1))*(.45+.5*h2);pr*=.80+.20*step(.5,fract(pf*2.+h2));pr=mix(pr,vec3(.62,.60,.55),step(.30,fract(rf*2.3+h1))*step(fract(rf*2.3+h1),.48)*.6);
   float ov=smoothstep(.02,.06,pf)*smoothstep(.98,.94,pf)*step(.08,rf)*step(rf,.40+.45*h2)*step(.10,h1);in_=mix(vec3(.12,.10,.085),pr,ov);in_=mix(in_,vec3(.34,.29,.23),step(rf,.08));avg=vec3(.23,.19,.15);}
  else if(tp<.62){float px=qr.x/.085,h1=h21(vec2(floor(px),sd+bi)),pf=fract(px),bt=.72+.35*h21(vec2(floor(px)*3.1,sd));vec3 k=mix(vec3(.50,.47,.42),mix(vec3(.12,.15,.22),mix(vec3(.38,.12,.12),vec3(.20,.24,.17),step(.8,h1)),step(.62,h1)),step(.34,h1))*(.55+.5*pf);in_=vec3(.42,.38,.33);in_=mix(in_,k,step(bt,qr.y)*step(qr.y,1.72)*step(.12,h1));in_=mix(in_,vec3(.55),step(abs(qr.y-1.76),.018));avg=vec3(.30,.27,.24);}
  else if(tp<.84){in_=mix(vec3(.17,.13,.10),vec3(.36,.28,.20),smoothstep(.9,2.6,qr.y));in_=qr.y<1.02?vec3(.24,.15,.09)*(.75+.35*step(.08,fract(qr.x*1.7))):in_;in_=mix(in_,vec3(.40,.34,.26),step(abs(qr.y-1.04),.03));float lx=fract(qr.x*.8+.2)-.5;float ds=length(vec2(lx*1.25,qr.y-2.05));lamp=max(lamp*0.,smoothstep(.10,.07,ds));in_+=vec3(.55,.36,.18)*exp(-ds*3.2)*.8;avg=vec3(.26,.20,.15);}
  else{in_=mix(vec3(.50,.48,.45),vec3(.34,.36,.38),step(.5,fract(sd*.3)))*(.88+.12*step(.03,fract(qs.x*.9)));avg=in_;lt=.42;lamp=0.;}
  in_=mix(in_,avg,fz);in_=qr.y>hz-.35&&tp<.62?vec3(.40,.38,.35):in_;in_=qr.y<.10?vec3(.18,.16,.14):in_;
  gEm=(in_*lt*vec3(1.,.86,.66)*mix(.26,1.25,uNight)+lamp*vec3(1.,.92,.78)*mix(.8,2.2,uNight))*g*(1.-mu)*inn;vec3 wc=mix(vec3(.16,.16,.165),mix(in_*.22,vec3(.12,.12,.125),mu),g);c=mix(c,wc,inn);gRo=mix(gRo,mix(.5,.04,g*(1.-mu)),inn);gGl=g*(1.-mu)*inn;gN2=mix(gN2,vec3(0,0,1),inn);}
}else if(v2<0.&&fl>.5&&fl<1.5&&len>4.&&g0>2.5){ // apartman kapısı
 vec2 q=vec2(p.x-len*.5,p.y);vec2 a=vec2(-.75,.0),b=vec2(.75,2.3);vec2 qs=q-vt.xy/vt.z*.3;float inn=bx(q,a,b,fw);float g=bx(qs,a,b,fw);float bars=1.-smoothstep(.018,.018+fw.x,abs(mod(qs.x,.18)-.09));bars=max(bars,1.-bx(qs,a+vec2(.07),b-vec2(.07),fw));vec3 wc=mix(vec3(.40,.38,.36),mix(vec3(.05,.055,.06),vec3(.13,.10,.08),bars),g);c=mix(c,wc,inn);gRo=mix(gRo,.35,inn);gEm+=vec3(1.,.8,.5)*.10*uNight*g*inn;}
diffuseColor.rgb=c;`)
    .replace('#include <color_fragment>','')
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=gRo;')
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec3 Tn=normalize((viewMatrix*vec4(T0,0.)).xyz),Bn=normalize((viewMatrix*vec4(0,1,0,0.)).xyz);normal=normalize(Tn*gN2.x*.8*(1.-far)+Bn*gN2.y*.8*(1.-far)+normal);}`)
    .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=gEm;');
    if(HAF){/* gürültü altı yerine iki kere, kabartı yok */const D=(a,b)=>{if(!s.fragmentShader.includes(a))console.warn('hafif cephe',a.slice(0,40));s.fragmentShader=s.fragmentShader.split(a).join(b)};
      D('gN2=texture(tN,vec3(suv*2.,6.)).xyz*2.-1.;','gN2=vec3(0.,0.,1.);float nA=vn(p*.42+sd),nB=vn(vec2(p.x*3.7+sd,p.y*.24));');D('gN2=texture(tN,vec3(p/2.,10.)).xyz*2.-1.;','');
      D('p.y+vn(p*1.3)*.7','p.y+nB*.7');D('.18*vn(p*.32+sd)','.18*nA');D('vn(vec2(p.x*4.3+sd,p.y*.22))*vn(vec2(p.x*1.1,p.y*.5+sd))','nB*(1.-nA*.8)');D('tp+vn(vec2(p.x*2.7,sd))*1.3','tp+nB*1.3');D('float dk=vn(p*.55+sd*.7);','float dk=nA;');
      s.fragmentShader=s.fragmentShader.replace(/\{vec3 Tn=normalize[^\n]*normal\);\}/,'').replace(/if\(uDet>\.5\)\{float ds=[\s\S]*?\n(?=if\(v2<0\.&&fl<2\.5&&g0)/,'')}
    sade(s);// renk çarpımı map aşamasında gerekli
    skyHook(s,1.6);s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor=mix(material.specularColor,vec3(.11),gGl);material.specularColorBlended=mix(material.specularColorBlended,vec3(.11),gGl);');
    s.fragmentShader=s.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );','vec4 diffuseColor=vec4(diffuse*vColor.rgb,opacity);');
  };
  m.customProgramCacheKey=()=>'facade';
  return m;
}
export function leafMaterial(){
  const m=new THREE.MeshStandardMaterial({map:TEX.leaf,alphaTest:.42,side:THREE.DoubleSide,roughness:.72,metalness:0});
  m.onBeforeCompile=s=>{s.uniforms.uT=G.time;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vAo;');s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;attribute float aAo;varying float vAo;').replace('#include <begin_vertex>',`#include <begin_vertex>
vAo=aAo;{vec4 iw=instanceMatrix[3];float a=sin(uT*1.3+iw.x*.7+position.y)*.035+sin(uT*2.7+position.x*3.+iw.z)*.015;transformed.x+=a*max(0.,position.y-1.);transformed.z+=a*.6*max(0.,position.y-1.);}`);
    s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
{float ao=vAo;
#if NUM_DIR_LIGHTS>0
float bk=pow(clamp(dot(-geometryViewDir,directionalLights[0].direction),0.,1.),2.5)*.9+.22;reflectedLight.directDiffuse+=material.diffuseColor*vec3(1.05,1.25,.45)*directionalLights[0].color*gSunSh*bk*ao*.32;
#endif
reflectedLight.directDiffuse*=mix(.45,1.25,ao);reflectedLight.indirectDiffuse*=mix(.5,1.95,ao);}`);skyHook(s,0.);};
  m.defines={YAP:1};m.customProgramCacheKey=()=>'leaf';return m;
}
