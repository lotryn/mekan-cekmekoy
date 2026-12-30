// Görüntü: gökyüzü, güneş, sinematik işlem hattı
import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {Pass,FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {G} from './mats.js';import {YAZILIM} from './settings.js';import {HAF,ORT,SADE,KAM} from './hafif.js';
// ---- atmosfer: tek saçılım (Rayleigh + Mie + ozon). Aynı hesap GPU'da gökyüzü tablosu, CPU'da ufuk rengi için
const ATM=`const vec3 bR=vec3(5.8e-3,13.5e-3,33.1e-3),bO=vec3(.65e-3,1.88e-3,.085e-3);const float bM=9.0e-3;
float tp(vec3 o,vec3 d){float b=dot(o,d),c=dot(o,o)-6420.*6420.;return -b+sqrt(max(b*b-c,0.));}
vec3 sac(vec3 v,vec3 s){vec3 o=vec3(0.,6360.12,0.);float T=min(tp(o,v),420.),mu=dot(v,s),pr=.0597*(1.+mu*mu),g=.77,pm=.0796*(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5);vec3 R=vec3(0.),M=vec3(0.),od=vec3(0.);float t0=0.;
 for(int i=0;i<18;i++){float x=(float(i)+1.)/18.,t1=T*x*x,dt=t1-t0;vec3 p=o+v*(t0+t1)*.5;t0=t1;float h=max(length(p)-6360.,0.),dr=exp(-h/8.)*dt,dm=exp(-h/1.2)*dt,oz=max(0.,1.-abs(h-25.)/15.)*dt;od+=vec3(dr,dm,oz);float L=tp(p,s)/6.;vec3 ol=vec3(0.);for(int j=0;j<6;j++){float q=max(length(p+s*(float(j)+.5)*L)-6360.,0.);ol+=vec3(exp(-q/8.),exp(-q/1.2),max(0.,1.-abs(q-25.)/15.))*L;}
  vec3 a=exp(-(bR*(od.x+ol.x)+bM*1.1*(od.y+ol.y)+bO*(od.z+ol.z)));R+=a*dr;M+=a*dm;}return R*bR*pr+M*bM*pm;}`;
const sacJ=(v,s)=>{const bR=[5.8e-3,13.5e-3,33.1e-3],bO=[.65e-3,1.88e-3,.085e-3],bM=9e-3,tp=(o,d)=>{const b=o[0]*d[0]+o[1]*d[1]+o[2]*d[2],c=o[0]*o[0]+o[1]*o[1]+o[2]*o[2]-6420*6420;return-b+Math.sqrt(Math.max(b*b-c,0))},E=Math.exp,o=[0,6360.12,0],T=Math.min(tp(o,v),420),mu=v[0]*s[0]+v[1]*s[1]+v[2]*s[2],pr=.0597*(1+mu*mu),g=.77,pm=.0796*(1-g*g)/Math.pow(1+g*g-2*g*mu,1.5),O=[0,0,0],r=[0,0,0];let t0=0;
  for(let i=0;i<14;i++){const x=(i+1)/14,t1=T*x*x,dt=t1-t0,m=(t0+t1)/2,p=[o[0]+v[0]*m,o[1]+v[1]*m,o[2]+v[2]*m];t0=t1;const h=Math.max(Math.hypot(...p)-6360,0),dr=E(-h/8)*dt,dm=E(-h/1.2)*dt;O[0]+=dr;O[1]+=dm;O[2]+=Math.max(0,1-Math.abs(h-25)/15)*dt;const L=tp(p,s)/6,l=[0,0,0];for(let j=0;j<6;j++){const k=(j+.5)*L,q=Math.max(Math.hypot(p[0]+s[0]*k,p[1]+s[1]*k,p[2]+s[2]*k)-6360,0);l[0]+=E(-q/8)*L;l[1]+=E(-q/1.2)*L;l[2]+=Math.max(0,1-Math.abs(q-25)/15)*L}
    for(let c=0;c<3;c++)r[c]+=E(-(bR[c]*(O[0]+l[0])+bM*1.1*(O[1]+l[1])+bO[c]*(O[2]+l[2])))*(dr*bR[c]*pr+dm*bM*pm)}return r};
// ---- hava perspektifi: sis rengi bakış yönünden ve güneşten gelir, yükseğe çıktıkça incelir
// uFg: güneş tarafı ufuk, karşı ufuk, güneş yönü, (güneş hâlesi, açık mı, görüş uzaklığı), hâle rengi
const FG=new Float32Array(15);FG[7]=1;FG[11]=650;
for(const k in THREE.ShaderLib){const u=THREE.ShaderLib[k].uniforms;if(u&&u.fogColor)u.uFg={value:FG}}
{const C=THREE.ShaderChunk;C.fog_pars_vertex=C.fog_pars_vertex.replace('varying float vFogDepth;','varying float vFogDepth;varying vec3 vFogW;');C.fog_vertex=C.fog_vertex.replace('vFogDepth = - mvPosition.z;','vFogDepth=-mvPosition.z;vFogW=mvPosition.xyz*mat3(viewMatrix);');
C.fog_pars_fragment=C.fog_pars_fragment.replace('varying float vFogDepth;','varying float vFogDepth;varying vec3 vFogW;uniform vec3 uFg[5];');
C.fog_fragment=`#ifdef USE_FOG
{float fd=length(vFogW);
#ifdef FOG_EXP2
float dd=fogDensity*fd;
if(uFg[3].y>.5){vec3 v=vFogW/max(fd,1e-3);float dy=vFogW.y/70.;dd*=clamp(abs(dy)<.01?1.:(1.-exp(-dy))/dy,.25,1.6);dd+=smoothstep(.55,1.05,fd/uFg[3].z)*.75;
float k=dot(normalize(v.xz+1e-5),normalize(uFg[2].xz+1e-5))*.5+.5;vec3 hz=mix(uFg[1],uFg[0],k*k)+uFg[4]*pow(max(dot(v,uFg[2]),0.),10.)*uFg[3].x;vec3 fa=1.-exp(-dd*dd*vec3(.80,1.,1.24));gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(fogColor,hz,.35+.6*smoothstep(.05,.7,fa.g)),fa);}
else gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,1.-exp(-dd*dd));
#else
gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,smoothstep(fogNear,fogFar,vFogDepth));
#endif
}
#endif`}
// ---- gölge: temas noktasında keskin, uzaklaştıkça yumuşayan süzgeç + uzak mesafe haritası
{const C=THREE.ShaderChunk;C.common+='\nfloat gSunSh=1.;\n';
let p=C.shadowmap_pars_fragment;const a=p.indexOf('vec2 texelSize = vec2( 1.0 ) / shadowMapSize;'),b=p.indexOf(') * 0.2;',a);if(a>0&&b>0){
p=p.slice(0,a)+(ORT?`vec2 r=vec2(cos(interleavedGradientNoise(gl_FragCoord.xy)*PI2),sin(interleavedGradientNoise(gl_FragCoord.xy)*PI2))*1.25/shadowMapSize,r2=vec2(-r.y,r.x);
shadow=.25*(texture(shadowMap,shadowCoord.xyz+vec3(r,0.))+texture(shadowMap,shadowCoord.xyz-vec3(r,0.))+texture(shadowMap,shadowCoord.xyz+vec3(r2,0.))+texture(shadowMap,shadowCoord.xyz-vec3(r2,0.)));`:`vec2 texelSize=vec2(1.)/shadowMapSize;float phi=interleavedGradientNoise(gl_FragCoord.xy)*PI2;
vec2 pl=vec2(0.);if(abs(pdet)>1e-14)pl=clamp(vec2(pdy.y*pdx.z-pdx.y*pdy.z,pdx.x*pdy.z-pdy.x*pdx.z)/pdet,vec2(-3.),vec2(3.));
if(shadowRadius>1.5){float b1=0.,b2=0.;vec2 kk=texelSize*shadowRadius;for(int i=0;i<4;i++){vec2 o=vogelDiskSample(i,4,phi)*kk*.32;b1+=1.-texture(shadowMap,vec3(shadowCoord.xy+o,shadowCoord.z+dot(o,pl)-.0050));o*=2.4;b2+=1.-texture(shadowMap,vec3(shadowCoord.xy+o,shadowCoord.z+dot(o,pl)-.0230));}
 float pen=max((.020+.055*b1*.25+.20*b2*.25)*shadowRadius,1.1);shadow=0.;for(int i=0;i<14;i++){vec2 o=vogelDiskSample(i,14,phi)*texelSize*pen;shadow+=texture(shadowMap,vec3(shadowCoord.xy+o,shadowCoord.z+dot(o,pl)));}shadow/=14.;}
else{shadow=0.;for(int i=0;i<5;i++){vec2 o=vogelDiskSample(i,5,phi)*texelSize*max(shadowRadius,1.)*1.3;shadow+=texture(shadowMap,vec3(shadowCoord.xy+o,shadowCoord.z+dot(o,pl)));}shadow*=.2;}`)+p.slice(b+8);
const k=p.indexOf('shadowCoord.xyz /= shadowCoord.w;');if(!ORT)p=p.slice(0,k)+'shadowCoord.xyz/=shadowCoord.w;vec3 pdx=dFdx(shadowCoord.xyz),pdy=dFdy(shadowCoord.xyz);float pdet=pdx.x*pdy.y-pdx.y*pdy.x;'+p.slice(k+33);
const e=p.lastIndexOf('#endif');p=p.slice(0,e)+`
#if NUM_DIR_LIGHT_SHADOWS > 1
float sunCsm(){vec3 c=vDirectionalShadowCoord[0].xyz;vec2 m=min(c.xy,1.-c.xy);float k=smoothstep(.0,.07,min(m.x,m.y))*step(c.z,1.);
float f=getShadow(directionalShadowMap[1],directionalLightShadows[1].shadowMapSize,1.,directionalLightShadows[1].shadowBias,directionalLightShadows[1].shadowRadius,vDirectionalShadowCoord[1]);
${ORT?'if(k<=0.||f<=0.)return f;':''}float n=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,1.,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]);${ORT?'return min(f,mix(1.,n,k));':'return mix(f,n,k);'}}
#endif
`+p.slice(e);C.shadowmap_pars_fragment=p}
let l=C.lights_fragment_begin;const q='#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )',i=l.indexOf(q),j=l.indexOf('#endif',i);const old=l.slice(i+q.length,j);
C.lights_fragment_begin=l.slice(0,i)+q+`
#if NUM_DIR_LIGHT_SHADOWS > 1 && UNROLLED_LOOP_INDEX == 0
${ORT?'#ifdef YAP\ngSunSh=receiveShadow?sunCsm():1.;\n#else\ngSunSh=dot(geometryNormal,directLight.direction)<=0.?0.:receiveShadow?sunCsm():1.;\n#endif\n':'gSunSh=receiveShadow?sunCsm():1.;'}directLight.color*=gSunSh;
#elif UNROLLED_LOOP_INDEX == 0
`+old+`
gSunSh=receiveShadow?getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, 1., directionalLightShadow.shadowBias, 1., vDirectionalShadowCoord[ i ] ):1.;
#endif
`+l.slice(j)}
export const TIMES={ // güneş yönü, renkler
 aksam:{dir:[-.62,.36,.70],sun:'#ffc98a',si:5.2,top:'#2f5f9e',mid:'#8fb0cf',hor:'#f3cfa0',gnd:'#6b6258',fog:'#c9b9a4',fd:.00115,env:1.62,wet:.30,bn:.105,night:.12,exp:1.24,sat:1.06,tint:[1.03,1.0,.955]},
 gunduz:{dir:[-.42,.78,.46],sun:'#fff0d8',si:5.0,top:'#2a66b8',mid:'#7fb0e0',hor:'#cfe0ee',gnd:'#6d6a62',fog:'#b9c8d4',fd:.0009,env:1.55,wet:.03,bn:.12,night:0,exp:.86,sat:1.08,tint:[1.0,1.0,1.0]},
 gece:{dir:[.45,.62,-.55],sun:'#a9c2ee',si:1.9,top:'#060c1c',mid:'#101d38',hor:'#39415c',gnd:'#16171c',fog:'#1a2233',fd:.0019,env:4.4,wet:.86,bn:.03,night:1,exp:1.95,sat:.98,tint:[.98,1.0,1.05]},
};
const GRI=new THREE.Color();
const KF=(h,b,o={})=>{const t={gl:b==='gece'?.25:1,...TIMES[b],...o};for(const n of['sun','top','mid','hor','gnd','fog'])t[n]=new THREE.Color(t[n]);t.dir=new THREE.Vector3(...t.dir).normalize();t.tint=new THREE.Vector3(...t.tint);t.h=h;return t};
const SFK={dir:[.86,.10,.50],sun:'#ffb27a',si:1.2,top:'#2a4674',mid:'#7d8fb4',hor:'#f0b493',fog:'#b5a6a6',fd:.0016,env:1.9,night:.55,exp:1.42,bn:.06,gl:.6},AK2={dir:[-.70,.11,.70],sun:'#ff8d4e',si:1.7,top:'#22406f',mid:'#7a7fa6',hor:'#f2a56c',fog:'#b8937f',fd:.0014,env:1.8,night:.42,exp:1.38,bn:.07,gl:.8};
const GUN=[KF(0,'gece'),KF(4.6,'gece'),KF(5.3,'gece',{si:0,night:.9}),KF(5.7,'aksam',{...SFK,si:0,night:.7}),KF(6.6,'aksam',SFK),KF(8.2,'aksam',{dir:[.78,.42,.47],night:0,sun:'#ffdcae',top:'#2b62a8',mid:'#86b2da',hor:'#e6dccb',fog:'#c2c4c2',exp:1.0}),KF(10,'gunduz',{dir:[.48,.74,.47],env:1.85}),KF(13,'gunduz',{dir:[-.02,.90,.43],env:1.9}),KF(15.4,'gunduz'),KF(17.6,'aksam'),KF(19.2,'aksam',AK2),KF(19.7,'aksam',{...AK2,dir:[-.71,.05,.70],si:0,night:.66,hor:'#a8757a',env:2.4}),KF(20.4,'gece',{si:0,night:.9}),KF(21.3,'gece'),KF(24.01,'gece')];
const FSV='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,1.,1.);}';
class SunRays extends Pass{ // ışık huzmeleri: derinlikten maske, çeyrek boy, radyal bulanıklık
  constructor(){super();this.a=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType});this.b=this.a.clone();this.sun=new THREE.Vector3();this.k=0;
    this.m1=new THREE.ShaderMaterial({uniforms:{t:{value:null},d:{value:null},s:{value:new THREE.Vector2()},asp:{value:1}},vertexShader:FSV,fragmentShader:'varying vec2 vUv;uniform sampler2D t,d;uniform vec2 s;uniform float asp;void main(){float z=texture2D(d,vUv).x;vec3 c=min(texture2D(t,vUv).rgb,vec3(4.));vec2 q=(vUv-s)*vec2(asp,1.);float r=1.-smoothstep(0.,.65,length(q));gl_FragColor=vec4(c*step(.99999,z)*r,1.);}'});
    this.m2=new THREE.ShaderMaterial({uniforms:{t:{value:null},s:{value:new THREE.Vector2()},st:{value:1}},vertexShader:FSV,fragmentShader:'varying vec2 vUv;uniform sampler2D t;uniform vec2 s;uniform float st;void main(){vec2 d=(s-vUv)*st/18.;vec2 p=vUv;vec3 c=vec3(0.);float w=1.,a=0.;for(int i=0;i<18;i++){c+=texture2D(t,p).rgb*w;a+=w;w*=.95;p+=d;}gl_FragColor=vec4(c/a,1.);}'});
    this.q=new FullScreenQuad(this.m1);this.needsSwap=false}
  setSize(w,h){this.a.setSize(w>>2,h>>2);this.b.setSize(w>>2,h>>2);this.m1.uniforms.asp.value=w/h}
  render(r,wb,rb){if(this.k<=0)return;const u=this.m1.uniforms;u.t.value=rb.texture;u.d.value=this.depth;u.s.value.set(this.sun.x,this.sun.y);this.q.material=this.m1;r.setRenderTarget(this.a);this.q.render(r);this.q.material=this.m2;this.m2.uniforms.s.value.copy(u.s.value);this.m2.uniforms.t.value=this.a.texture;this.m2.uniforms.st.value=.75;r.setRenderTarget(this.b);this.q.render(r);this.m2.uniforms.t.value=this.b.texture;this.m2.uniforms.st.value=.16;r.setRenderTarget(this.a);this.q.render(r)}}
const FINAL={uniforms:{tDiffuse:{value:null},tRay:{value:null},tDep:{value:null},ray:{value:0},t:{value:0},sat:{value:1.1},tint:{value:new THREE.Vector3(1,1,1)},vig:{value:.32},grain:{value:.03},hurt:{value:0},dof:{value:0},foc:{value:10},nf:{value:new THREE.Vector2(.08,1600)},res:{value:new THREE.Vector2(1,1)},ca:{value:.5},exp:{value:1},scope:{value:0},sharp:{value:.35},dead:{value:0}},vertexShader:FSV,
 fragmentShader:`varying vec2 vUv;uniform sampler2D tDiffuse,tRay,tDep;uniform float foc,ray,t,sat,vig,grain,hurt,dof,ca,exp,scope,sharp,dead;uniform vec3 tint;uniform vec2 nf,res;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float lin(float d){return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
// AgX (Troy Sobotka, sadeleştirilmiş) + hafif kontrast
vec3 agx(vec3 c){const mat3 a=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);c=a*c;c=clamp((log2(max(c,1e-10))+12.47393)/16.5,0.,1.);vec3 x2=c*c,x4=x2*x2;c=15.5*x4*x2-40.14*x4*c+31.96*x4-6.868*x2*c+.4298*x2+.1191*c-.00232;return c;}
vec3 agxe(vec3 c){const mat3 a=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);return a*c;}
void main(){vec2 uv=vUv,c0=uv-.5;float r2=dot(c0,c0);vec2 px=1./res;vec3 c;vec2 off=c0*r2*ca*.012;
 c.r=texture2D(tDiffuse,uv-off).r;c.g=texture2D(tDiffuse,uv).g;c.b=texture2D(tDiffuse,uv+off).b;
 if(sharp>0.){vec3 b=(texture2D(tDiffuse,uv+vec2(px.x,0.)).rgb+texture2D(tDiffuse,uv-vec2(px.x,0.)).rgb+texture2D(tDiffuse,uv+vec2(0.,px.y)).rgb+texture2D(tDiffuse,uv-vec2(0.,px.y)).rgb)*.25;vec3 d=c-b;c+=clamp(d,-.12*c-.01,.12*c+.01)*sharp*2.;}
 if(dof>.01){float dz=texture2D(tDep,uv).x,z=lin(dz),f=foc;float co=dz<.04?0.:clamp(abs(z-f)/max(z,.5)*1.2-.18,0.,1.)*dof*6.*res.y/1080.*smoothstep(.0,.05,r2);if(co>.4){vec3 s=c;float w=1.;for(int i=0;i<16;i++){float fi=float(i),a=fi*2.39996,q=sqrt((fi+.5)/16.)*co;vec3 k=min(texture2D(tDiffuse,uv+vec2(cos(a),sin(a))*q*px).rgb,vec3(6.));float ww=1.+dot(k,vec3(.3));s+=k*ww;w+=ww;}c=s/w;}}
 if(ray>0.)c+=texture2D(tRay,uv).rgb*ray;
 c*=exp;c=agx(max(c,0.));
 float L=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(L),c,sat*1.06);c=pow(max(c,0.),vec3(1.14));c=c*1.10;c=agxe(c);c=pow(max(c,0.),vec3(2.2));
 c*=mix(vec3(.93,.98,1.06),tint,smoothstep(.0,.35,L)); // gölgede soğuk, ışıkta sıcak
 c*=1.-vig*smoothstep(.12,.62,r2*1.25);
 c=mix(c,vec3(c.r*.9+.10*dot(c,vec3(.33)),c.g*.25,c.b*.22),hurt*smoothstep(.03,.42,r2));
 c=mix(c,vec3(dot(c,vec3(.3,.59,.11)))*.7,dead);
 if(scope>.5){float a=res.x/res.y;float d=length(c0*vec2(a,1.));c*=1.-smoothstep(.405,.415,d);c=mix(c,vec3(0.),smoothstep(.36,.415,d)*.7);}
 c=c*12.92*step(c,vec3(.0031308))+(1.055*pow(max(c,vec3(1e-6)),vec3(1./2.4))-.055)*step(vec3(.0031308),c);
 c+=(h(uv*res+fract(t)*91.)-.5)*grain;gl_FragColor=vec4(c,1.);}`};
const FX=ORT?105:235;
// son geçiş: kenar yumuşatma (FXAA) + ekrana büyütürken keskinleştirme
const SONF={uniforms:{tDiffuse:{value:null},px:{value:new THREE.Vector2()}},vertexShader:FSV,fragmentShader:`varying vec2 vUv;uniform sampler2D tDiffuse;uniform vec2 px;
float lu(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){vec2 u=vUv;vec3 m=texture2D(tDiffuse,u).rgb,a=texture2D(tDiffuse,u+vec2(-.5,-.5)*px).rgb,b=texture2D(tDiffuse,u+vec2(.5,-.5)*px).rgb,c=texture2D(tDiffuse,u+vec2(-.5,.5)*px).rgb,d=texture2D(tDiffuse,u+vec2(.5,.5)*px).rgb;
float M=lu(m),A=lu(a),B=lu(b),C=lu(c),D=lu(d),lo=min(M,min(min(A,B),min(C,D))),hi=max(M,max(max(A,B),max(C,D)));vec3 o;
if(hi-lo<max(.035,hi*.11)){vec3 k=m*2.-(a+b+c+d)*.25;o=clamp(mix(m,k,.55),min(m,min(min(a,b),min(c,d))),max(m,max(max(a,b),max(c,d))));}
else{vec2 r=vec2(-((A+B)-(C+D)),(A+C)-(B+D));float q=max((A+B+C+D)*.03,.008),f=1./(min(abs(r.x),abs(r.y))+q);r=clamp(r*f,-8.,8.)*px;
 vec3 x=.5*(texture2D(tDiffuse,u+r*(-1./6.)).rgb+texture2D(tDiffuse,u+r*(1./6.)).rgb),y=x*.5+.25*(texture2D(tDiffuse,u-r*.5).rgb+texture2D(tDiffuse,u+r*.5).rgb);float L=lu(y);o=L<lo||L>hi?x:y;}
gl_FragColor=vec4(o,1.);}`};
export class Gfx{
  constructor(cv){
    this.R=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance',stencil:false});this.R.shadowMap.enabled=true;this.R.shadowMap.type=THREE.PCFShadowMap;this.R.toneMapping=THREE.NoToneMapping;this.R.outputColorSpace=THREE.LinearSRGBColorSpace;this.R.info.autoReset=false;
    this.scene=new THREE.Scene();this.cam=new THREE.PerspectiveCamera(75,1,.08,1600);
    this.vm=new THREE.Scene();this.vmCam=new THREE.PerspectiveCamera(54,1,.01,12);
    this.sun=new THREE.DirectionalLight('#fff',4);this.sun.castShadow=true;this.scene.add(this.sun,this.sun.target);this.vsun=new THREE.DirectionalLight('#fff',4);this.vm.add(this.vsun,this.vsun.target);
    const f=this.sunF=new THREE.DirectionalLight('#000',0);f.castShadow=true;f.shadow.autoUpdate=false;f.shadow.mapSize.set(2048,2048);f.shadow.bias=-.0006;f.shadow.normalBias=.30;f.shadow.radius=1;Object.assign(f.shadow.camera,{left:-FX,right:FX,top:FX,bottom:-FX,near:1,far:760});f.shadow.camera.updateProjectionMatrix();this.scene.add(f,f.target);this.fp=new THREE.Vector3(1e6,0,0);this.ft=0;this.hid=[];
    {const u=f.shadow.updateMatrices.bind(f.shadow);f.shadow.updateMatrices=l=>{const H=this.hid;const off=o=>{if(o.castShadow&&!o.isLight){o.castShadow=false;H.push(o)}};for(const c of this.scene.children){if(c.isLight)continue;if(c!==this.cityRoot)c.traverseVisible(off);else if(!ORT)for(const t of c.children)if(t.visible)for(const d of t.children)if(d.isGroup&&d.userData.det)for(const m of d.children)if(!m.userData.far)off(m)}u(l)}}
    if(ORT){const a=this.sun.shadow,u=a.updateMatrices.bind(a);a.updateMatrices=l=>{if(this.cityRoot)this.cityRoot.visible=false;u(l)};const v=f.shadow.updateMatrices;f.shadow.updateMatrices=l=>{if(this.cityRoot)this.cityRoot.visible=true;v(l)}}
    const sh=this.sun.shadow;sh.bias=-.00022;sh.normalBias=.035;if(ORT){sh.bias=-.0007;sh.normalBias=.06;f.shadow.bias=-.0005;f.shadow.normalBias=.07}sh.camera.near=1;sh.camera.far=260;
    this.sky=new THREE.Mesh(new THREE.SphereGeometry(1200,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:new THREE.Color()},mid:{value:new THREE.Color()},hor:{value:new THREE.Color()},gnd:{value:new THREE.Color()},sd:{value:new THREE.Vector3()},sc:{value:new THREE.Color()},yg:{value:0},night:G.night,t:G.time,lut:{value:null},atm:{value:0},ak:{value:1},hs:{value:new THREE.Vector3()},ha:{value:new THREE.Vector3()}},
      vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.9999995;}',
      fragmentShader:`varying vec3 d;uniform vec3 top,mid,hor,gnd,sd,sc,hs,ha;uniform float night,t,yg,atm,ak;uniform sampler2D lut;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<${HAF?3:ORT?4:6};i++){s+=a*n(p);p=p*2.03+vec2(3.1,1.7);a*=.5;}return s;}
void main(){vec3 v=normalize(d);float y=v.y;vec3 c=mix(hor,mid,smoothstep(0.,.22,y));c=mix(c,top,smoothstep(.15,.75,y));vec3 hr=hor;if(atm>.001){float kz=dot(normalize(v.xz+1e-5),normalize(sd.xz+1e-5));vec3 a=texture2D(lut,vec2(acos(clamp(kz,-1.,1.))/3.14159*.992+.004,sqrt(clamp(y,0.,1.))*.984+.008)).rgb*ak;float al=dot(a,vec3(.2126,.7152,.0722));a/=1.+max(al-.55,0.)*.75;c=mix(c,a,atm);kz=kz*.5+.5;hr=mix(hor,mix(ha,hs,kz*kz),atm);c=mix(c,hr,atm*smoothstep(.055,.0,y));}c=mix(c,gnd,smoothstep(0.,-.12,y)*(1.-atm)+atm*smoothstep(-.10,-.35,y));float s=max(dot(v,sd),0.);c+=sc*(pow(s,6.)*.10*(1.-atm)+pow(s,48.)*.25*(1.-.72*atm)+pow(s,900.)*1.2*atm)*(1.-night*.8);
if(y>.01){vec2 p=v.xz/(y+.12)*1.15+t*.004;float f=fb(p),g=fb(p+sd.xz*.12);float m=smoothstep(.50-.40*yg,.78-.30*yg,f)*smoothstep(.01,.14,y);float li=clamp(.55+(f-g)*2.6,0.,1.);float gz=pow(s,14.)*(1.-m*.55)*atm;vec3 cl=mix(mix(mid,hr,.35+.25*atm)*.62,sc*.33*(1.-yg)+hr*(.75+.2*yg),li)+sc*gz*.8;c=mix(c,cl,m*.82*(1.-night*.55)*mix(1.,smoothstep(.02,.16,y),atm));if(night>.4){vec2 q=v.xz/(y+.35)*150.,ci=floor(q);float r1=h(ci),r2=h(ci+7.3);float st=(1.-yg)*step(.985,r1)*smoothstep(.22,.04,length(fract(q)-.5-.25*(vec2(r2,h(ci+3.1))-.5)))*(.25+r2*r2*1.6);c+=vec3(.8,.9,1.)*st*(1.-m)*smoothstep(.05,.4,y)*night;}}
c+=sc*(1.-yg)*smoothstep(.99955,.9998,s)*(night>.5?3.:14.);gl_FragColor=vec4(c,1.);}`}));this.sky.frustumCulled=false;this.sky.renderOrder=SADE?10:-10;this.scene.add(this.sky);
    this.pm=new THREE.PMREMGenerator(this.R);
    this.lt=new THREE.WebGLRenderTarget(128,64,{type:THREE.HalfFloatType,depthBuffer:false});this.lq=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:{s:{value:new THREE.Vector3()}},vertexShader:FSV,fragmentShader:'varying vec2 vUv;uniform vec3 s;'+ATM+'void main(){float a=(vUv.x-.004)/.992*3.14159,y=clamp((vUv.y-.008)/.984,0.,1.);y=max(y*y,.0025);float r=sqrt(1.-y*y);gl_FragColor=vec4(sac(vec3(cos(a)*r,y,sin(a)*r),normalize(vec3(length(s.xz),max(s.y,.012),0.))),1.);}',depthTest:false,depthWrite:false}));this.sky.material.uniforms.lut.value=this.lt.texture;
    this.lights=[];for(let i=0;i<(HAF?2:ORT?3:5);i++){const l=new THREE.PointLight('#ffd9a0',0,14,1.8);this.scene.add(l);this.lights.push(l)}
    this.flash=new THREE.PointLight('#ffc070',0,11,2);if(!SADE)this.scene.add(this.flash);this.vflash=new THREE.PointLight('#ffc070',0,3,1.6);this.vm.add(this.vflash);this.vin=new THREE.PointLight('#ffe0b0',0,6,1.2);this.vin.position.set(-.6,.9,.4);this.vm.add(this.vin);
    this.hl=new THREE.SpotLight('#ffedd0',0,48,.62,.7,1.1);this.scene.add(this.hl,this.hl.target);
    if(HAF)for(const s of[this.scene,this.vm]){const h=new THREE.HemisphereLight('#fff','#fff',1);s.add(h);(this.hm=this.hm||[]).push(h)}
    this.q={};this.setTime('aksam')
  }
  // gün: anahtar kareler arasında yumuşak geçiş. h: saat, y: yağmur, w: zemindeki ıslaklık
  setTime(k){this.gun({aksam:17.6,gunduz:15,gece:23}[k],this.yg||0,this.isl??(k==='gunduz'?.03:.25),0,true)}
  gun(h,y=0,w=0,dt=0,zor=false){this.sh=h;this.yg=y;this.isl=w;let i=0;while(i<GUN.length-2&&GUN[i+1].h<=h)i++;const A=GUN[i],B=GUN[i+1],k=Math.max(0,Math.min(1,(h-A.h)/(B.h-A.h))),e=k*k*(3-2*k),m=(a,b)=>a+(b-a)*e,T=this.T=this.T0||(this.T0={dir:new THREE.Vector3(),sun:new THREE.Color(),top:new THREE.Color(),mid:new THREE.Color(),hor:new THREE.Color(),gnd:new THREE.Color(),fog:new THREE.Color(),tint:new THREE.Vector3()});
    for(const n of['sun','top','mid','hor','gnd','fog'])T[n].copy(A[n]).lerp(B[n],e);for(const n of['si','fd','env','bn','night','exp','sat','gl'])T[n]=m(A[n],B[n]);T.tint.copy(A.tint).lerp(B.tint,e);T.dir.copy(A.dir).lerp(B.dir,k).normalize();
    if(y>0){const q=y*.85;for(const n of['top','mid','hor']){const c=T[n],l=(c.r*.2126+c.g*.7152+c.b*.0722)*(n==='top'?1.25:.86);c.lerp(GRI.setRGB(l*.96,l,l*1.06),q)}const l=T.fog.r*.3+T.fog.g*.6+T.fog.b*.1;T.fog.lerp(GRI.setRGB(l*.86,l*.92,l),q);T.si*=1-.86*y;T.fd*=1+2.4*y;T.env*=1-.10*y;T.sat*=1-.12*y;T.gl*=1-y;T.bn*=1-.6*y}
    this.gece=T.night;this.time=T.night>.55?'gece':T.night>.035||h<8.2?'aksam':'gunduz';this.dir=this.dir||new THREE.Vector3();this.dir.copy(T.dir);this.sun.color.copy(T.sun);this.sun.intensity=T.si;this.vsun.color.copy(T.sun);const u=this.sky.material.uniforms;for(const n of['top','mid','hor','gnd'])u[n].value.copy(T[n]);u.sd.value.copy(this.dir);u.sc.value.copy(T.sun).multiplyScalar(T.gl);u.yg.value=y;G.night.value=T.night;G.rain.value=y;
    this.hava(T,u,y);
    if(this.blm)this.blm.strength=.20-.09*T.night;G.wet.value=this.q.yans===0?0:Math.min(1,Math.max(T.night*.34+.10*(1-Math.min(1,Math.abs(h-17.8)/2)),w*.95));G.bnc.value.copy(T.sun).multiply(this.bk0||(this.bk0=new THREE.Color(.92,.80,.66))).multiplyScalar(T.si*T.bn);if(!this.scene.fog)this.scene.fog=new THREE.FogExp2('#fff',.001);this.scene.fog.color.copy(T.fog);this.scene.fog.density=T.fd;
    this.simsek=Math.max(0,(this.simsek||0)-dt*2.6);const f=this.simsek>0?(.5+.5*Math.sin(this.simsek*38))*this.simsek:0;this.scene.environmentIntensity=T.env*(1+f*5);this.vm.environmentIntensity=T.env;if(this.fin){const q=this.fin.uniforms;q.sat.value=T.sat;q.tint.value.copy(T.tint);q.exp.value=T.exp*(this.q.bright||1)}
    if(!this.sonD||this.sonD.angleTo(this.dir)>.04){(this.sonD=this.sonD||new THREE.Vector3()).copy(this.dir);this.fp.x=1e6}
    this.et=(this.et||0)+dt;const dh=Math.abs(h-(this.eh??99))+Math.abs(y-(this.ey??9))*2;if(zor||dh>.09&&this.et>4){this.eh=h;this.ey=y;this.et=0;this.cevre()}}
  // gökyüzü tablosu ve ufuk rengi: güneş biraz kayınca yenilenir
  hava(T,u,y){const ac=this.q.gok===0?0:1,at=ac*(1-THREE.MathUtils.smoothstep(T.night,.40,.86))*(1-.92*y)*.86;u.atm.value=at;const D=this.dir;G.sunW.value.copy(D);const L=(a)=>a[0]*.2126+a[1]*.7152+a[2]*.0722,F=FG;
    if(at>.001&&(!this.ld||this.ld.distanceTo(D)>.006)){(this.ld=this.ld||new THREE.Vector3()).copy(D);const ey=Math.max(.012,D.y*Math.min(1,.12+D.y/.42));this.lq.material.uniforms.s.value.set(D.x,ey,D.z);const R=this.R,rt=R.getRenderTarget();R.setRenderTarget(this.lt);this.lq.render(R);R.setRenderTarget(rt);
      const sy=ey,sr=Math.sqrt(1-sy*sy),s=[sr,sy,0],n=(a,e)=>{const r=Math.sqrt(1-e*e);return[Math.cos(a)*r,e,Math.sin(a)*r]};this.sH=[sacJ(n(.25,.03),s),sacJ(n(2.7,.03),s),sacJ(n(1.6,.30),s),sacJ(n(1.6,.03),s)]}
    const H=this.sH;if(H){const lm=T.mid.r*.2126+T.mid.g*.7152+T.mid.b*.0722,lh=T.hor.r*.2126+T.hor.g*.7152+T.hor.b*.0722,k=.55*lm/Math.max(L(H[2]),1e-6)+.45*lh/Math.max(L(H[3]),1e-6);u.ak.value=k;const kis=a=>{const q=Math.min(1,lh*2.2/Math.max(L(a)*k,1e-6));return a.map(x=>x*k*q)};const a=kis(H[0]),b=kis(H[1]);u.hs.value.fromArray(a);u.ha.value.fromArray(b);
      const h=[T.hor.r,T.hor.g,T.hor.b],f=[T.fog.r,T.fog.g,T.fog.b];for(let i=0;i<3;i++){const z=f[i]*.5+h[i]*.5;F[i]=z+(a[i]*.92-z)*at;F[3+i]=z+(b[i]*.92-z)*at}}
    F[6]=D.x;F[7]=D.y;F[8]=D.z;F[9]=at*.26;F[10]=ac;F[11]=this.q.view||650;F[12]=T.sun.r*T.gl;F[13]=T.sun.g*T.gl;F[14]=T.sun.b*T.gl}
  cevre(){const T=this.T,s=this.es||(this.es=new THREE.Scene());if(!this.esk){this.esk=this.sky.clone();const lu=this.sky.material.uniforms.lut;lu.value=null;this.esk.material=this.sky.material.clone();lu.value=this.lt.texture;this.esk.material.uniforms.night=G.night;s.add(this.esk)}const u=this.esk.material.uniforms;for(const n of['top','mid','hor']){const c=T[n],l=c.r*.2126+c.g*.7152+c.b*.0722;u[n].value.copy(c).lerp(GRI.setRGB(l*1.04,l,l*.98),.62-.27*T.night)}u.gnd.value.copy(T.gnd);u.sd.value.copy(this.dir);u.sc.value.copy(T.sun).multiplyScalar(T.gl);u.yg.value=this.yg;u.atm.value=0;if(this.hm){/* gökyüzünün yarım küre toplamı */const g=[0,0,0],A=['r','g','b'],ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};for(let i=0;i<12;i++){const y=(i+.5)/12,k=ss(0,.22,y),m=ss(.15,.75,y);A.forEach((c,j)=>{const h=u.hor.value[c],o=u.mid.value[c],t=u.top.value[c];let v=h+(o-h)*k;v+=(t-v)*m;g[j]+=v*2*y/12})}for(const h of this.hm){h.color.setRGB(g[0],g[1],g[2]).multiplyScalar(Math.PI*1.08);h.groundColor.copy(T.gnd).multiplyScalar(Math.PI)}if(this.env)return}const e=this.pm.fromScene(s,0,.1,2000);if(this.env)this.env.dispose();this.env=e;this.scene.environment=e.texture;this.vm.environment=e.texture}
  // q: {scale, shadow:0-3, ao, bloom, rays, dof, grain, aa, view, bright, vig}
  configure(q){this.q=q;G.det.value=q.det??2;const R=this.R;const S=[0,1024,2048,4096][q.shadow],ex=[0,ORT?20:34,46,60][q.shadow];this.sun.castShadow=q.shadow>0;const sh=this.sun.shadow;if(sh.mapSize.x!==S&&S){sh.mapSize.set(S,S);if(sh.map){sh.map.dispose();sh.map=null}}Object.assign(sh.camera,{left:-ex,right:ex,top:ex,bottom:-ex});sh.camera.updateProjectionMatrix();this.ex=ex;sh.radius=q.shadow>1?S/(2*ex):1;const fr=q.shadow>1||ORT&&q.shadow>0;if(this.sunF.castShadow!==fr||this.sunF.visible!==fr){this.sunF.castShadow=this.sunF.visible=fr;if(!fr&&this.sunF.shadow.map){this.sunF.shadow.map.dispose();this.sunF.shadow.map=null}}this.fp.x=1e6;
    this.build();this.resize()}
  build(){const q=this.q;if(this.rt)this.rt.dispose();if(this.comp)this.comp.dispose();
    this.rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:q.aa?4:0});this.rt.depthTexture=new THREE.DepthTexture(4,4,THREE.UnsignedIntType);
    if(SADE){this.ssr=this.rays=this.blm=null;const k=this.comp=new KisaHat(this,q);this.ao=k.ao;this.fin=k;k.uniforms=k.u;const u=k.u;u.grain.value=q.grain?.028:0;u.vig.value=q.cine?.34:.1;this.eh=99;this.T0?this.gun(this.sh??17.6,this.yg||0,this.isl||0,0,true):this.setTime(this.time||'aksam');return}
    const c=this.comp=new EffectComposer(this.R,new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType}));c.renderToScreen=true;
    const self=this;const src=new Pass();src.needsSwap=true;const cp=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:{t:{value:null}},vertexShader:FSV,fragmentShader:'varying vec2 vUv;uniform sampler2D t;void main(){vec4 c=texture2D(t,vUv);float m=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c.rgb*(m>7.?(7.+(m-7.)/(1.+(m-7.)*.12))/m:1.),c.a);}',depthTest:false,depthWrite:false}));src.render=(r,w)=>{cp.material.uniforms.t.value=self.rt.texture;r.setRenderTarget(w);cp.render(r)};c.addPass(src);
    this.ao=null;if(q.ao){const a=this.ao=new AoPass();c.addPass(a)}
    this.ssr=null;if(q.ao&&q.yans!==0&&!SADE){this.ssr=new SsrPass();c.addPass(this.ssr)}
    this.rays=null;if(q.rays){this.rays=new SunRays();c.addPass(this.rays)}
    this.blm=null;if(q.bloom){this.blm=new UnrealBloomPass(new THREE.Vector2(256,256),.20,.62,1.6);c.addPass(this.blm)}
    this.fin=new ShaderPass(FINAL);this.fin.uniforms=THREE.UniformsUtils.clone(FINAL.uniforms);this.fin.material.uniforms=this.fin.uniforms;const u=this.fin.uniforms;u.grain.value=q.grain?.028:0;u.ca.value=q.cine?.35:0;u.vig.value=q.cine?.34:.1;u.sharp.value=q.sharp??.35;c.addPass(this.fin);
    this.eh=99;this.T0?this.gun(this.sh??17.6,this.yg||0,this.isl||0,0,true):this.setTime(this.time||'aksam')}
  resize(w=innerWidth,h=innerHeight){const q=this.q;let pw,ph;if(q.res>0){ph=q.res;pw=Math.round(q.res*w/h)}else{const s=(q.scale||1)*Math.min(devicePixelRatio||1,2);pw=Math.round(w*s);ph=Math.round(h*s)}
    const mx=this.R.capabilities.maxTextureSize;const f=Math.min(1,mx/Math.max(pw,ph))*(this.dyn||1);pw=Math.round(pw*f);ph=Math.round(ph*f);this.pw=pw;this.ph=ph;this.R.setPixelRatio(1);if(HAF||ORT&&(this.dyn||1)<.75){/* ekran kartı zayıf: büyütmeyi tarayıcı yapsın */const e=this.R.domElement.style;e.width='100%';e.height='100%';this.R.setSize(pw,ph,false)}else if(SADE){const o=Math.min(1,1920/Math.max(w,1))*Math.min(devicePixelRatio||1,Math.max(1,1920/w)),ow=Math.max(pw,Math.round(w*o)),oh=Math.max(ph,Math.round(h*o));this.R.setSize(ow,oh,false)}else this.R.setSize(pw,ph,false);this.rt.setSize(pw,ph);this.comp.setPixelRatio(1);this.comp.setSize(pw,ph);if(this.blm)this.blm.setSize(pw>>1,ph>>1);this.fin.uniforms.res.value.set(pw,ph);this.cam.aspect=this.vmCam.aspect=w/h;this.cam.updateProjectionMatrix();this.vmCam.updateProjectionMatrix()}
  follow(p){const e=this.ex||40,k=e*2/(this.sun.shadow.mapSize.x||1024);const f=new THREE.Vector3(0,0,-1).applyQuaternion(this.cam.quaternion);f.y=0;f.normalize();const t=new THREE.Vector3(p.x+f.x*e*.55,0,p.z+f.z*e*.55);
    // titremeyi önlemek için ışık uzayında yuvarla
    const m=new THREE.Matrix4().lookAt(this.dir,new THREE.Vector3(),new THREE.Vector3(0,1,0)),mi=m.clone().invert();t.applyMatrix4(mi);t.x=Math.round(t.x/k)*k;t.y=Math.round(t.y/k)*k;t.applyMatrix4(m);
    this.sun.target.position.copy(t);this.sun.position.copy(t).addScaledVector(this.dir,130);this.sun.target.updateMatrixWorld();
    if(this.sunF.visible){const d=Math.hypot(p.x-this.fp.x,p.z-this.fp.z),n=performance.now();if(d>(ORT?16:22)||n-this.ft>4000&&d>.5||n-this.ft>15000){this.fp.set(p.x,0,p.z);this.ft=n;const F=this.sunF;F.target.position.set(p.x+f.x*(ORT?38:60),0,p.z+f.z*(ORT?38:60));F.position.copy(F.target.position).addScaledVector(this.dir,380);F.target.updateMatrixWorld();F.shadow.needsUpdate=true}}this.vsun.position.copy(this.dir).applyQuaternion(this.cam.quaternion.clone().invert()).multiplyScalar(4)}
  render(dt,o={}){const R=this.R;R.info.reset();G.time.value+=dt;this.sky.position.copy(this.cam.position);const u=this.fin.uniforms;u.t.value=G.time.value;u.hurt.value=o.hurt||0;u.dof.value=this.q.dof?(o.dof||0):0;u.foc.value=o.foc||20;u.scope.value=o.scope?1:0;u.dead.value=o.dead||0;u.nf.value.set(this.cam.near,this.cam.far);
    R.setRenderTarget(this.rt);R.autoClear=true;const fu=this.sunF.visible&&this.sunF.shadow.needsUpdate;if(fu&&!ORT&&this.sun.shadow.map)this.sun.shadow.autoUpdate=false;if(ORT&&this.sun.castShadow){/* gölge haritası her karede değil, sırayla */const s=this.sun.shadow;this.gk=(this.gk||0)+1;s.autoUpdate=false;if(this.gk%((this.kis||0)>1?3:2)===0)s.needsUpdate=true}
    {const c=this.cam;KAM.x=c.position.x;KAM.y=c.position.y;KAM.z=c.position.z;KAM.k=Math.min(1,Math.tan(c.fov*.00873)/.7);KAM.ac=c.parent?0:1}try{R.render(this.scene,this.cam)}finally{KAM.ac=0}if(ORT&&this.cityRoot)this.cityRoot.visible=true;if(fu){this.sun.shadow.autoUpdate=true;for(const o of this.hid)o.castShadow=true;this.hid.length=0}
    if(o.vm){R.autoClear=false;const gl=R.getContext();gl.depthRange(0,.04);const sm=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;R.render(this.vm,this.vmCam);R.shadowMap.autoUpdate=sm;gl.depthRange(0,1);R.autoClear=true;this.vmDrawn=true}else this.vmDrawn=false;
    u.tDep.value=this.rt.depthTexture;
    if(this.ao){this.ao.depth=this.rt.depthTexture;this.ao.cam=this.cam;this.ao.vm=o.vm?1:0}
    if(this.ssr){this.ssr.enabled=G.wet.value>.02;this.ssr.depth=this.rt.depthTexture;this.ssr.src=this.rt.texture;this.ssr.cam=this.cam}
    if(this.rays){const s=this.dir.clone().multiplyScalar(500).add(this.cam.position).project(this.cam);const f=new THREE.Vector3(0,0,-1).applyQuaternion(this.cam.quaternion).dot(this.dir);const k=THREE.MathUtils.smoothstep(f,.15,.75)*(.34-.22*this.gece)*(1-(this.yg||0))*(1-.35*this.sky.material.uniforms.atm.value);this.rays.sun.set(s.x*.5+.5,s.y*.5+.5,0);this.rays.k=k;this.rays.depth=this.rt.depthTexture;u.tRay.value=this.rays.a.texture;u.ray.value=k}else u.ray.value=0;
    this.comp.render(dt)}
}
// zayıf ekran kartı için kısa hat: sahne > yarım boy köşe gölgesi + sekizde bir parlama > renk (8 bit) > kenar yumuşatıp ekrana
class KisaHat{constructor(g,q){this.g=g;this.q=q;const rt=(o={})=>new THREE.WebGLRenderTarget(4,4,{type:THREE.UnsignedByteType,depthBuffer:false,...o});this.f=new FullScreenQuad();this.ldr=rt();const H={type:THREE.HalfFloatType};this.b1=rt(H);this.b2=rt(H);this.ao=q.ao?new AoPass():null;
    this.es=new THREE.ShaderMaterial({uniforms:{t:{value:null},s:{value:new THREE.Vector2()}},vertexShader:FSV,fragmentShader:'varying vec2 vUv;uniform sampler2D t;uniform vec2 s;vec3 k(vec2 o){vec3 c=min(texture2D(t,vUv+o*s).rgb,vec3(12.));float l=dot(c,vec3(.2126,.7152,.0722));return c*smoothstep(1.3,2.3,l);}void main(){gl_FragColor=vec4((k(vec2(-2.))+k(vec2(2.,-2.))+k(vec2(-2.,2.))+k(vec2(2.)))*.25,1.);}',depthTest:false,depthWrite:false});
    this.bl=new THREE.ShaderMaterial({uniforms:{t:{value:null},s:{value:new THREE.Vector2()}},vertexShader:FSV,fragmentShader:'varying vec2 vUv;uniform sampler2D t;uniform vec2 s;void main(){vec3 c=texture2D(t,vUv).rgb*.18;float w=.18;for(int i=1;i<=6;i++){float f=float(i)*1.6,k=.17*exp(-f*f/42.);c+=(texture2D(t,vUv+s*f).rgb+texture2D(t,vUv-s*f).rgb)*k;w+=2.*k;}gl_FragColor=vec4(c/w,1.);}',depthTest:false,depthWrite:false});
    const u=this.u=THREE.UniformsUtils.clone(FINAL.uniforms);u.tAo={value:null};u.tBl={value:null};u.kBl={value:0};
    let fs=FINAL.fragmentShader.replace('uniform sampler2D tDiffuse,tRay,tDep;','uniform sampler2D tDiffuse,tRay,tDep,tAo,tBl;uniform float kBl;').replace('c.r=texture2D(tDiffuse,uv-off).r;c.g=texture2D(tDiffuse,uv).g;c.b=texture2D(tDiffuse,uv+off).b;',`c=texture2D(tDiffuse,uv).rgb;c*=1./max(1.,max(c.r,max(c.g,c.b))/9.);
${q.ao?'{vec2 o=texture2D(tAo,uv).rg;float k=mix(o.r,1.,smoothstep(.5,1.,o.g)),l=dot(c,vec3(.3,.59,.11));k=mix(k,1.,smoothstep(1.2,4.,l)*.8);vec3 m=vec3(pow(k,1.35));c*=mix(m,vec3(1.),(1.-m)*c*.4);}':''}
${q.bloom?'c+=texture2D(tBl,uv).rgb*kBl;':''}`).replace(/ if\(sharp>0\.\)[^\n]*\n/,'').replace(/ if\(dof>\.01\)[^\n]*\n/,'');
    if(HAF){const D=(a,b)=>{if(!fs.includes(a))console.warn('hafif son',a);fs=fs.replace(a,b)};D('c=pow(max(c,0.),vec3(1.14));','c=max(c,0.);c*=.83+.17*c;');D('c=pow(max(c,0.),vec3(2.2));','c=max(c,0.);c*=c*(.78+.22*c);');D('c=c*12.92*step(c,vec3(.0031308))+(1.055*pow(max(c,vec3(1e-6)),vec3(1./2.4))-.055)*step(vec3(.0031308),c);','{vec3 a1=sqrt(max(c,0.)),a2=sqrt(a1),a3=sqrt(a2);c=max(.585122381*a1+.783140355*a2-.368262736*a3,0.);}');D('c+=(h(uv*res+fract(t)*91.)-.5)*grain;','')}
    this.fin=new THREE.ShaderMaterial({uniforms:u,vertexShader:FSV,fragmentShader:fs,depthTest:false,depthWrite:false});this.son=new THREE.ShaderMaterial({uniforms:THREE.UniformsUtils.clone(SONF.uniforms),vertexShader:FSV,fragmentShader:SONF.fragmentShader,depthTest:false,depthWrite:false})}
  setSize(w,h){this.ldr.setSize(w,h);const a=w>>3,b=h>>3;this.b1.setSize(a,b);this.b2.setSize(a,b);this.es.uniforms.s.value.set(1/w,1/h);this.bw=a;this.bh=b;this.ao&&this.ao.setSize(w,h);this.son.uniforms.px.value.set(1/w,1/h);this.u.res.value.set(w,h)}
  setPixelRatio(){}
  dispose(){for(const t of[this.ldr,this.b1,this.b2])t.dispose();for(const m of[this.es,this.bl,this.fin,this.son])m.dispose();if(this.ao){this.ao.a.dispose();this.ao.b.dispose()}}
  c(m,h){const R=this.g.R;this.f.material=m;R.setRenderTarget(h);this.f.render(R)}
  render(){const g=this.g,q=this.q,s=g.rt.texture,R=g.R,ac=R.autoClear;R.autoClear=false;const kis=g.kis||0;if(this.ao){if(kis<1){this.ao.hesap(R);this.u.tAo.value=this.ao.a.texture}else{if(!this.ak){const d=new THREE.DataTexture(new Uint8Array([255,0,255,255]),1,1);d.needsUpdate=true;this.ak=d}this.u.tAo.value=this.ak}}
    if(kis>1)this.u.kBl.value=0;if(q.bloom&&kis<2){this.es.uniforms.t.value=s;this.c(this.es,this.b1);const u=this.bl.uniforms;u.t.value=this.b1.texture;u.s.value.set(1/this.bw,0);this.c(this.bl,this.b2);u.t.value=this.b2.texture;u.s.value.set(0,1/this.bh);this.c(this.bl,this.b1);this.u.tBl.value=this.b1.texture;this.u.kBl.value=.34-.10*(g.gece||0)}
    this.u.tDiffuse.value=s;if(HAF&&(YAZILIM||(g.dyn||1)<.9)||(g.kis||0)>1)this.c(this.fin,null);else{this.c(this.fin,this.ldr);this.son.uniforms.tDiffuse.value=this.ldr.texture;this.c(this.son,null)}R.autoClear=ac}}
class AoPass extends Pass{ // derinlikten normal çıkaran ufuk tabanlı AO + temas gölgesi, yarım boy, iki yönlü bulanık
  constructor(){super();const rt=()=>new THREE.WebGLRenderTarget(4,4,{type:THREE.UnsignedByteType});this.a=rt();this.b=rt();
    this.m=new THREE.ShaderMaterial({uniforms:{d:{value:null},ip:{value:new THREE.Matrix4()},p:{value:new THREE.Matrix4()},r:{value:new THREE.Vector2()}},vertexShader:FSV,fragmentShader:`varying vec2 vUv;uniform sampler2D d;uniform mat4 ip,p;uniform vec2 r;
${ORT?'vec3 P(vec2 u){float z=-p[3][2]/(texture2D(d,u).x*2.-1.+p[2][2]);return vec3(-(u*2.-1.+vec2(p[2][0],p[2][1]))*z/vec2(p[0][0],p[1][1]),z);}':'vec3 P(vec2 u){vec4 q=ip*vec4(u*2.-1.,texture2D(d,u).x*2.-1.,1.);return q.xyz/q.w;}'}float h(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){float z=texture2D(d,vUv).x;if(z>.99999||z<.04){gl_FragColor=vec4(1.);return;}vec3 c=P(vUv);vec2 e=1./r;vec3 a=P(vUv+vec2(e.x,0.))-c,b=c-P(vUv-vec2(e.x,0.)),g=P(vUv+vec2(0.,e.y))-c,k=c-P(vUv-vec2(0.,e.y));vec3 dx=abs(a.z)<abs(b.z)?a:b,dy=abs(g.z)<abs(k.z)?g:k;vec3 n=normalize(cross(dx,dy));
float R=clamp(.55+(-c.z)*.03,.45,2.2);float sr=clamp(R*p[1][1]*.5/(-c.z),.004,.16);float an=h(gl_FragCoord.xy)*6.2832,o=0.;float jt=h(gl_FragCoord.xy+17.);
for(int i=0;i<${ORT?4:6};i++){float t=an+float(i)*${ORT?'1.5708':'1.0472'};vec2 dr=vec2(cos(t)*r.y/r.x,sin(t));float m=.06;for(int j=0;j<${ORT?3:4};j++){float s=(float(j)+.4+jt*.8)/${ORT?'3.2':'4.2'};vec3 v=P(vUv+dr*sr*s*s)-c;float l=length(v);float f=1.-smoothstep(R*.4,R,l);m=max(m,dot(n,v)/(l+1e-4)*f);}o+=m-.06;}
o=1.-clamp(o/${ORT?'4.':'6.'}*1.75,0.,1.);gl_FragColor=vec4(o,clamp(-c.z/120.,0.,1.),0.,1.);}`,depthTest:false,depthWrite:false});
    this.bl=new THREE.ShaderMaterial({uniforms:{t:{value:null},s:{value:new THREE.Vector2()}},vertexShader:FSV,fragmentShader:'varying vec2 vUv;uniform sampler2D t;uniform vec2 s;void main(){vec4 c=texture2D(t,vUv);float a=c.r,w=1.;for(int i=-3;i<=3;i++){if(i==0)continue;vec4 q=texture2D(t,vUv+s*float(i));float k=exp(-abs(q.g-c.g)*260.)*(1.-abs(float(i))*.18);a+=q.r*k;w+=k;}gl_FragColor=vec4(a/w,c.g,0.,1.);}',depthTest:false,depthWrite:false});
    this.mx=new THREE.ShaderMaterial({uniforms:{t:{value:null},a:{value:null}},vertexShader:FSV,fragmentShader:'varying vec2 vUv;uniform sampler2D t,a;void main(){vec4 c=texture2D(t,vUv);vec2 o=texture2D(a,vUv).rg;float k=mix(o.r,1.,smoothstep(.5,1.,o.g));float l=dot(c.rgb,vec3(.3,.59,.11));k=mix(k,1.,smoothstep(1.2,4.,l)*.8);vec3 m=vec3(pow(k,1.35));gl_FragColor=vec4(c.rgb*mix(m,vec3(1.),(1.-m)*c.rgb*.4),c.a);}',depthTest:false,depthWrite:false});this.q=new FullScreenQuad(this.m)}
  setSize(w,h){this.w=w>>1;this.h=h>>1;this.a.setSize(this.w,this.h);this.b.setSize(this.w,this.h);this.m.uniforms.r.value.set(this.w,this.h)}
  render(r,wb,rb){this.hesap(r);this.q.material=this.mx;this.mx.uniforms.t.value=rb.texture;this.mx.uniforms.a.value=this.a.texture;r.setRenderTarget(wb);this.q.render(r)}
  hesap(r){const u=this.m.uniforms;u.d.value=this.depth;u.p.value.copy(this.cam.projectionMatrix);u.ip.value.copy(this.cam.projectionMatrixInverse);this.q.material=this.m;r.setRenderTarget(this.a);this.q.render(r);this.q.material=this.bl;const b=this.bl.uniforms;b.t.value=this.a.texture;b.s.value.set(1/this.w,0);r.setRenderTarget(this.b);this.q.render(r);b.t.value=this.b.texture;b.s.value.set(0,1/this.h);r.setRenderTarget(this.a);this.q.render(r)}}

class SsrPass extends Pass{ // ıslak zeminde ekran uzayı yansıması: zemin malzemesi parlaklığını alfa kanalına yazar
  constructor(){super();this.a=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType});this.b=this.a.clone();
    this.m=new THREE.ShaderMaterial({uniforms:{d:{value:null},t:{value:null},ip:{value:new THREE.Matrix4()},p:{value:new THREE.Matrix4()},v:{value:new THREE.Matrix4()},iv:{value:new THREE.Matrix4()}},vertexShader:FSV,fragmentShader:`varying vec2 vUv;uniform sampler2D d,t;uniform mat4 ip,p,v,iv;
vec3 P(vec2 u,float z){vec4 q=ip*vec4(u*2.-1.,z*2.-1.,1.);return q.xyz/q.w;}float h(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){gl_FragColor=vec4(0.);float w=1.-texture2D(t,vUv).a;float z=texture2D(d,vUv).x;if(w<.02||z>.99999||z<.04)return;
 vec3 c=P(vUv,z);if(-c.z>90.)return;vec3 wp=(iv*vec4(c,1.)).xyz;float rg=1.-w;vec2 e=(vec2(vn(wp.xz*9.),vn(wp.xz*9.+31.))-.5)*(.014+.10*rg);vec3 n=normalize((v*vec4(e.x,1.,e.y,0.)).xyz);vec3 V=normalize(c),R=reflect(V,n);if(R.z>.35)return;
 float F=.05+.95*pow(1.-clamp(dot(-V,n),0.,1.),4.);float s=.18+.0012*c.z*c.z*.2,o=s*(.4+.9*h(gl_FragCoord.xy)),pv=0.;c+=n*.02*(1.-c.z*.05);
 for(int i=0;i<30;i++){vec3 q=c+R*o;vec4 k=p*vec4(q,1.);if(k.w<.1)break;vec2 u=k.xy/k.w*.5+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)break;float zd=texture2D(d,u).x;
  if(zd>.04){float zs=P(u,zd).z,df=zs-q.z;if(df>0.&&df<s*1.6+.12&&zd<.99999){float a=pv,b=o;for(int j=0;j<5;j++){float m=(a+b)*.5;vec3 g=c+R*m;vec4 k2=p*vec4(g,1.);vec2 u2=k2.xy/k2.w*.5+.5;float z2=P(u2,texture2D(d,u2).x).z;if(z2>g.z)b=m;else a=m;u=u2;}
   vec2 ed=smoothstep(vec2(0.),vec2(.10,.12),u)*smoothstep(vec2(0.),vec2(.10,.06),1.-u);gl_FragColor=vec4(min(texture2D(t,u).rgb,vec3(6.)),clamp(w*F*1.25,0.,.92)*ed.x*ed.y*(1.-smoothstep(28.,46.,o))*smoothstep(90.,50.,-c.z));return;}}
  pv=o;s*=1.155;o+=s;}}`,depthTest:false,depthWrite:false});
    this.bl=new THREE.ShaderMaterial({uniforms:{t:{value:null},s:{value:new THREE.Vector2()}},vertexShader:FSV,fragmentShader:'varying vec2 vUv;uniform sampler2D t;uniform vec2 s;void main(){vec4 a=vec4(0.);float w=0.;for(int i=-3;i<=3;i++){vec4 q=texture2D(t,vUv+s*float(i));float k=1.-abs(float(i))*.22;a+=vec4(q.rgb*q.a,q.a)*k;w+=k;}gl_FragColor=vec4(a.rgb/max(a.a,1e-4),a.a/w);}',depthTest:false,depthWrite:false});
    this.mx=new THREE.ShaderMaterial({uniforms:{t:{value:null},a:{value:null},g:{value:null}},vertexShader:FSV,fragmentShader:'varying vec2 vUv;uniform sampler2D t,a,g;void main(){vec4 c=texture2D(t,vUv),r=texture2D(a,vUv);float m=step(.02,1.-texture2D(g,vUv).a);gl_FragColor=vec4(mix(c.rgb,r.rgb,r.a*m),1.);}',depthTest:false,depthWrite:false});this.q=new FullScreenQuad(this.m)}
  setSize(w,h){this.w=w>>1;this.h=h>>1;this.a.setSize(this.w,this.h);this.b.setSize(this.w,this.h)}
  dispose(){this.a.dispose();this.b.dispose()}
  render(r,wb,rb){const u=this.m.uniforms;u.d.value=this.depth;u.t.value=this.src;u.p.value.copy(this.cam.projectionMatrix);u.ip.value.copy(this.cam.projectionMatrixInverse);u.v.value.copy(this.cam.matrixWorldInverse);u.iv.value.copy(this.cam.matrixWorld);this.q.material=this.m;r.setRenderTarget(this.a);this.q.render(r);
    this.q.material=this.bl;const b=this.bl.uniforms;b.t.value=this.a.texture;b.s.value.set(1/this.w,0);r.setRenderTarget(this.b);this.q.render(r);b.t.value=this.b.texture;b.s.value.set(0,1.5/this.h);r.setRenderTarget(this.a);this.q.render(r);
    this.q.material=this.mx;const m=this.mx.uniforms;m.t.value=rb.texture;m.a.value=this.a.texture;m.g.value=this.src;r.setRenderTarget(wb);this.q.render(r)}}
