// Karakterler: iskelet çözücü (IK), yürüyüş, nişan, oturma, ragdoll
import {HAF} from './hafif.js';import * as THREE from 'three';import {sopaMesh,SOPA} from './guns.js';
const SOG=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});
// vuruş yolu: [t, el (gövdeye göre), sopa yönü]
const SY=[[0,[-.17,.02,.26],[-.30,.93,-.20]],[.24,[-.24,.10,.16],[-.55,.62,-.56]],[.46,[-.03,.02,.44],[-.10,.10,.99]],[.68,[.18,.0,.34],[.93,.12,.34]],[.84,[.12,.02,.30],[.45,.80,.10]],[1,[-.17,.02,.26],[-.30,.93,-.20]]];
export function sopaYol(x,G,U){let i=0;while(i<SY.length-2&&x>SY[i+1][0])i++;const a=SY[i],b=SY[i+1];let t=Math.min(1,Math.max(0,(x-a[0])/(b[0]-a[0])));t=i===0?t*t*(3-2*t):t;G.set(...a[1]).lerp(new THREE.Vector3(...b[1]),t);U.set(...a[2]).lerp(new THREE.Vector3(...b[2]),t).normalize()}
import {loadGlb} from './pak.js';
import {skyHook} from './mats.js';
const V=THREE.Vector3,Q=THREE.Quaternion,M4=THREE.Matrix4;
const v=(x=0,y=0,z=0)=>new V(x,y,z);
const X=v(1,0,0),Y=v(0,1,0),Z=v(0,0,1);
export const KINDS={mavi:{name:'Sporcu',H:1.82},genc:{name:'Genç',H:1.76},lavuk:{name:'Lavuk',H:1.80},takimli:{name:'Takımlı',H:1.84},polis:{name:'Polis',H:1.88},iri:{name:'İri',H:1.90},sari:{name:'Sarışın',H:1.76},gotik:{name:'İlayda',H:1.70},gomlek:{name:'Gömlekli',H:1.79},ceket:{name:'Ağır abi',H:1.84},kasket:{name:'Klarnetçi',H:1.72},abla:{name:'Abla',H:1.66},beyaz:{name:'Beyaz Ceketli',H:1.82},iso:{name:'Deri Ceketli',H:1.80},kiz:{name:'Nil',H:1.72},kiz2:{name:'Melis',H:1.68},genco:{name:'Şapkalı',H:1.74},nejat:{name:'Nejat',H:1.82},safak:{name:'Şafak',H:1.80},akbay:{name:'Akbay',H:1.78}};
export const LIB={};
export const clamp=(x,a,b)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t, ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export const damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));

function charMaterial(t){
  const m=new THREE.MeshStandardMaterial({map:t.c,normalMap:t.n,metalness:0,roughness:1});
  m.normalScale.set(.9,.9);
  m.userData.u={top:{value:new THREE.Color(1,1,1)},bot:{value:new THREE.Color(1,1,1)},amt:{value:new THREE.Vector2(0,0)},ayk:{value:new THREE.Color(1,1,1)},sac:{value:new THREE.Color(1,1,1)},am2:{value:new THREE.Vector2(0,0)},spk:{value:new THREE.Vector2(9,0)},mk:{value:t.m},hit:{value:0}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uTop:m.userData.u.top,uBot:m.userData.u.bot,uAmt:m.userData.u.amt,uAyk:m.userData.u.ayk,uSac:m.userData.u.sac,uAm2:m.userData.u.am2,uSpk:m.userData.u.spk,uMk:m.userData.u.mk,uHit:m.userData.u.hit});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vRp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRp=position.yz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec2 vRp;uniform vec2 uSpk;
uniform vec3 uTop,uBot,uAyk,uSac;uniform vec2 uAmt,uAm2;uniform sampler2D uMk;uniform float uHit;vec3 gMk;`)
    .replace('#include <map_fragment>',`#include <map_fragment>
if(vRp.x>uSpk.x+uSpk.y*vRp.y)discard;gMk=texture2D(uMk,vMapUv).rgb;{float L=dot(diffuseColor.rgb,vec3(.3,.59,.11));float a=step(.75,gMk.r),b=step(.42,gMk.r)*(1.-a),sy=step(.26,gMk.r)*step(gMk.r,.42),sh=step(.10,gMk.r)*step(gMk.r,.26);
diffuseColor.rgb=mix(diffuseColor.rgb,uTop*(.25+min(L,.16)*5.5),a*uAmt.x);diffuseColor.rgb=mix(diffuseColor.rgb,uBot*(.25+min(L,.22)*3.5),b*uAmt.y);diffuseColor.rgb=mix(diffuseColor.rgb,uAyk*(.30+min(L,.30)*2.6),sy*uAm2.x);diffuseColor.rgb=mix(diffuseColor.rgb,uSac*(.35+min(L,.30)*3.6),sh*uAm2.y);diffuseColor.rgb+=vec3(.5,.04,.02)*uHit;}`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(gMk.g*.95+.08,.25,1.);');skyHook(s)};
  m.customProgramCacheKey=()=>'char2';
  return m;
}
export async function loadChars(tick){
  const T=new THREE.TextureLoader();
  await Promise.all(Object.keys(KINDS).map(async k=>{
    const [g,c,n,m]=await Promise.all([loadGlb(`c_${k}`),T.loadAsync(`data/c_${k}_c.jpg`),T.loadAsync(`data/c_${k}_n.jpg`),T.loadAsync(`data/c_${k}_m.png`)]);
    c.colorSpace=THREE.SRGBColorSpace;for(const t of [c,n,m]){t.flipY=false;t.anisotropy=4;}m.magFilter=THREE.NearestFilter;m.minFilter=THREE.NearestMipmapNearestFilter;m.generateMipmaps=true;
    const S=[];g.scene.traverse(o=>{if(o.isSkinnedMesh)S.push(o)});
    const by=n=>S.find(o=>o.name===n)||S[0];
    const names=S[0].skeleton.bones.map(b=>b.name),off={},par={};
    for(const b of S[0].skeleton.bones){off[b.name]=b.position.clone();par[b.name]=b.parent&&b.parent.isBone?b.parent.name:null}
    const e={geo:[by('mesh').geometry,by('lod1').geometry,by('lod2').geometry],names,off,par,inv:S[0].skeleton.boneInverses,tex:{c,n,m},H:KINDS[k].H};
    e.arms=armsGeo(e.geo[0],names);
    LIB[k]=e;tick&&tick();
  }));
}
function armsGeo(g,names){ // yalnızca kollar: birinci şahıs görünümü
  const j=g.attributes.skinIndex,w=g.attributes.skinWeight,ix=g.index.array,ok=names.map(n=>/^[LR](ua|fa|tw|ha|i1|i2|f1|f2|th)$/.test(n));
  const f=i=>{let s=0;for(let k=0;k<4;k++)if(ok[j.getComponent(i,k)])s+=w.getComponent(i,k);return s>.9};
  const o=[];for(let i=0;i<ix.length;i+=3)if(f(ix[i])&&f(ix[i+1])&&f(ix[i+2]))o.push(ix[i],ix[i+1],ix[i+2]);
  const r=g.clone();r.setIndex(o);return r;
}
const mt=new M4(),mb=new M4(),mc=new M4(),t0=v(),t1=v(),t2=v(),t3=v(),t4=v(),t5=v(),q0=new Q(),q1=new Q(),q2=new Q();
// (d0,h0) taban eksenlerini (d,h) yönüne döndüren dörtlü
function basisQ(out,d0,h0,d,h){
  t4.crossVectors(d0,h0);mb.makeBasis(d0,h0,t4).transpose();
  t5.crossVectors(d,h).normalize();t3.crossVectors(t5,d).normalize();mc.makeBasis(d,t3,t5);
  return out.setFromRotationMatrix(mt.multiplyMatrices(mc,mb));
}
const nX=v(-1,0,0),nY=v(0,-1,0);
export class Actor{
  constructor(kind,{arms=false}={}){
    const L=this.lib=LIB[kind];this.kind=kind;this.group=new THREE.Group();this.bones={};this.H=L.H;this.k=L.H/1.8;
    this.mat=charMaterial(L.tex);
    const bs=L.names.map(n=>{const b=new THREE.Bone();b.name=n;b.position.copy(L.off[n]);this.bones[n]=b;return b});
    L.names.forEach(n=>{const p=L.par[n];p?this.bones[p].add(this.bones[n]):this.group.add(this.bones[n])});
    this.skel=new THREE.Skeleton(bs,L.inv);
    this.lods=(arms?[L.arms]:L.geo).map((g,i)=>{const m=new THREE.SkinnedMesh(g,this.mat);m.bind(this.skel,new M4());m.castShadow=!arms;m.receiveShadow=true;m.frustumCulled=false;m.visible=i===0;this.group.add(m);return m});
    this.arms=arms;
    this.w={};this.p={};for(const n of L.names){this.w[n]=new Q();this.p[n]=v()}
    this.ph=Math.random();this.mvx=0;this.mvz=0;this.cr=0;this.aim=0;this.lean=0;this.seed=Math.random()*10;this.t=Math.random()*20;
    this.gun=null;this.gunM=new M4();this.aimP=0;this.fl=0;this.flx=0;this.rag=null;this.sitk=0;this.step=0;this.land=0;
    this.len={ua:L.off.Lfa.length(),fa:L.off.Lha.length(),tl:L.off.Lsl.length(),sl:L.off.Lft.length()};
    this.footY=L.off.hips.y+L.off.Ltl.y+L.off.Lsl.y+L.off.Lft.y;
  }
  tint(top,bot){const u=this.mat.userData.u;if(top!=null){u.top.value.set(top);u.amt.value.x=1}if(bot!=null){u.bot.value.set(bot);u.amt.value.y=1}}
  renk(t,b,s,h){const u=this.mat.userData.u;for(const[c,k,v,n]of[[t,'top','amt','x'],[b,'bot','amt','y'],[s,'ayk','am2','x'],[h,'sac','am2','y']]){if(c)u[k].value.set(c);u[v].value[n]=c?1:0}}
  setLod(i){if(HAF&&this.lods.length>1)i=Math.min(this.lods.length-1,Math.max(1,i));for(let k=0;k<this.lods.length;k++)this.lods[k].visible=k===i}
  dispose(){this.mat.dispose();this.skel.dispose&&this.skel.dispose()}
  // çocuk kemiğin model uzayındaki yeri
  at(n){const P=this.lib.par[n];return this.p[n].copy(this.lib.off[n]).applyQuaternion(this.w[P]).add(this.p[P])}
  limb(a,b,c,la,lb,target,pole,d0,h0){ // iki kemik IK; a,b,c: üst, alt, uç
    const S=this.p[a];t0.subVectors(target,S);let D=t0.length();const mx=(la+lb)*.9985;if(D>mx){t0.multiplyScalar(mx/D);D=mx}if(D<.12){t0.set(0,-.12,0);D=.12}
    t0.multiplyScalar(1/D);
    t1.subVectors(pole,S);t1.addScaledVector(t0,-t1.dot(t0)).normalize();
    const x=(la*la-lb*lb+D*D)/(2*D),y=Math.sqrt(Math.max(1e-6,la*la-x*x));
    const E=this.p[b].copy(S).addScaledVector(t0,x).addScaledVector(t1,y),ex=E.x,ey=E.y,ez=E.z;
    const C=this.p[c].copy(S).addScaledVector(t0,D);
    const u=t0.set(ex-S.x,ey-S.y,ez-S.z).normalize(),l=t1.subVectors(C,E).normalize(),h=t2.crossVectors(u,l).normalize();
    basisQ(this.w[a],d0,h0,u,h);basisQ(this.w[b],d0,h0,l,h);
  }
  handQ(s,fing,palm){ // avuç ve parmak yönünden el dönüşü
    basisQ(this.w[s+'ha'],s==='R'?nX:X,nY,fing,palm);
  }
  fingers(s,curl,idx,thumb){
    const w=this.w[s+'ha'],sg=s==='R'?1:-1;const rot=(n,p,a,ax=Z)=>{this.w[n].copy(this.w[p]).multiply(q0.setFromAxisAngle(ax,a))};
    rot(s+'f1',s+'ha',curl*sg);rot(s+'f2',s+'f1',curl*1.15*sg);rot(s+'i1',s+'ha',idx*sg);rot(s+'i2',s+'i1',idx*1.2*sg);
    this.w[s+'th'].copy(w).multiply(q0.setFromAxisAngle(Y,-thumb*sg)).multiply(q1.setFromAxisAngle(Z,thumb*.6*sg));
  }
  twist(s){ // bilek dönüşünü ön kola yay
    const f=this.w[s+'fa'],h=this.w[s+'ha'];q0.copy(f).invert().multiply(h);const ax=q0.x,n=Math.hypot(ax,q0.w)||1;
    this.w[s+'tw'].copy(f).multiply(q1.set(ax/n,0,0,q0.w/n).slerp(q2.identity(),.35));
  }
  apply(){
    const L=this.lib;for(const n of L.names){const P=L.par[n],b=this.bones[n];if(P)b.quaternion.copy(this.w[P]).invert().multiply(this.w[n]);else{b.quaternion.copy(this.w[n]);b.position.copy(this.p[n])}}
  }
  // s: {vx,vz (yerel hız), crouch, aim, pitch, sit, air, look, cls:'pistol'|'rifle'|null, reach}
  update(dt,s){
    if(this.rag){this.ragStep(dt);return}
    dt=Math.min(dt,.05);this.t+=dt;const k=this.k,t=this.t+this.seed;
    this.mvx=damp(this.mvx,s.vx||0,11,dt);this.mvz=damp(this.mvz,s.vz||0,11,dt);this.cr=damp(this.cr,s.crouch?1:0,10,dt);this.sitk=damp(this.sitk,s.sit?1:0,9,dt);
    this.aim=damp(this.aim,s.aim??0,s.aim?13:7,dt);this.aimP=damp(this.aimP,s.pitch||0,18,dt);this.fl=damp(this.fl,0,7,dt);this.air=damp(this.air||0,s.air?1:0,12,dt);
    const sp=Math.hypot(this.mvx,this.mvz),mv=clamp(sp/1.4,0,1),run=ss(2.8,5.4,sp),cr=this.cr,sit=this.sitk;
    const L=this.lib,o=L.off,W=this.w,P=this.p;
    const stride=lerp(lerp(.62,.78,mv),1.55,run)*k*(1-cr*.25),oldph=this.ph;
    this.ph=(this.ph+dt*sp/(stride*2))%1;const ph=this.ph;
    if(sp>.6&&(Math.floor(oldph*2)!==Math.floor(ph*2)))this.step=1;
    const breath=Math.sin(t*1.7)*.5+.5,bob=Math.sin(ph*Math.PI*4+.6);
    const dx=sp>.05?this.mvx/sp:0,dz=sp>.05?this.mvz/sp:1;
    this.lean=damp(this.lean,run,6,dt);
    // kalça
    const hy=o.hips.y*(1-cr*.30-sit*.46)-mv*.018*k+bob*mv*lerp(.012,.028,run)*k-.012*k-.03*run*k+breath*.003;
    P.hips.set(Math.sin(ph*Math.PI*2)*.018*mv*k+(1-mv)*Math.sin(t*.5)*.008,hy,o.hips.z-cr*.05*k-sit*.02);
    const swing=Math.sin(ph*Math.PI*2);
    const rifle=s.cls==='rifle',blade=(rifle?-.42:-.10)*this.aim*(1-sit);
    const hipYaw=clamp(Math.atan2(dx,Math.abs(dz)+.35)*(dz<-.2?-1:1)*.55,-.7,.7)*mv+swing*.10*mv*(1-this.aim*.5)+blade*.55*(1-mv*.6);
    W.hips.setFromEuler(eu(.06*run+cr*.20-sit*.12,hipYaw,swing*.035*mv));const rd=s.ride;if(rd){P.hips.set(0,rd.hy,rd.hz);W.hips.setFromEuler(eu(rd.l*.55,0,0))}
    const cy=(rifle&&s.cls?-.12:0)*(1-this.aim)+blade-swing*.13*mv*(1-this.aim*.8)+(1-mv)*Math.sin(t*.37)*.02;
    const lean=.05+.20*run*dz+cr*.30+this.aim*.10+breath*.012+sit*.10+(s.type?.12:0);
    const fp=this.fl*.25;
    W.spine.setFromEuler(eu(lean*.6-fp,lerp(hipYaw,cy,.5),this.flx*this.fl*.12));
    W.chest.setFromEuler(eu(lean*.9+this.aimP*-.35*this.aim-fp*1.2,cy,this.flx*this.fl*.2));
    W.neck.setFromEuler(eu(lean*.4-this.aimP*.6*this.aim+(s.lookP||0)*.4,(s.look||0)*.45+cy*.25,0));
    W.head.setFromEuler(eu(.02-this.aimP*.85*(.4+.6*this.aim)+(s.lookP||0)-fp*.5,(s.look||0)+Math.sin(t*.31)*.10*(1-this.aim)*(1-mv),rifle?-.13*this.aim:0));
    if(rd&&!rd.gn){W.spine.setFromEuler(eu(rd.l*.85,0,0));W.chest.setFromEuler(eu(rd.l+breath*.01,0,0));W.neck.setFromEuler(eu(rd.n,(s.look||0)*.4,0));W.head.setFromEuler(eu(rd.n*.25+(s.lookP||0),s.look||0,0))}
    if(s.oyna){const j=this.t*7.3;P.hips.x+=Math.sin(j)*.035*k;P.hips.y+=Math.abs(Math.sin(j))*.02*k-.01;W.hips.setFromEuler(eu(.03,Math.sin(j*.5)*.35,Math.sin(j)*.10));W.chest.setFromEuler(eu(.04,-Math.sin(j*.5)*.2,-Math.sin(j)*.06));W.head.setFromEuler(eu(.02,Math.sin(j*.25)*.3,Math.sin(j)*.05))}
    if(s.yum&&s.yum.g>.3){const y=s.yum,x=y.s?Math.sin(Math.min(1,Math.max(0,(y.x-.1)/.8))*Math.PI)*1.3-(y.x>0&&y.x<.3?.3:0):(y.l>0?Math.sin(Math.min(1,y.l)*Math.PI):0)-(y.r>0?Math.sin(Math.min(1,y.r)*Math.PI):0);W.chest.setFromEuler(eu(lean*.9+.12,cy-x*.42,0))}
    for(const n of ['spine','chest','neck','head','Lua','Rua','Ltl','Rtl'])this.at(n);
    // bacaklar
    if(!this.arms)for(const sd of ['L','R']){
      const sg=sd==='L'?1:-1,p=(ph+(sd==='L'?0:.5))%1,st=lerp(.60,.40,run);let f,lift=0,tp=0;
      if(p<st){f=lerp(.5,-.5,p/st);tp=ss(.72,1,p/st)*lerp(.35,.75,run)}
      else{const u=(p-st)/(1-st);f=-.5*Math.cos(u*Math.PI);lift=Math.sin(u*Math.PI)*(1-.25*u);tp=lerp(lerp(.5,1.1,run),-.32,ss(0,.75,u))}
      const amp=stride*lerp(st,.92,run*.5)*mv,wd=lerp(.085,.05,run)*k+cr*.05+this.aim*(1-mv)*.05+(1-mv)*.03;
      const T=tf.set(sg*wd+dx*f*amp,this.footY+lift*lerp(.07,.24,run)*k*mv+tp*.055*mv*k,P.hips.z*0+dz*f*amp-.03*k+(1-mv)*(sg*(rifle?.13:.09)*(.35+.65*this.aim)+cr*sg*.16));
      if(sit>.01)T.lerp(tg.set(sg*.13*k,this.footY,.42*k+(sd==='L'?.03:-.05)),sit);
      if(this.air>.01)T.lerp(tg.set(sg*.10*k,this.footY+(sg>0?.26:.12)*k,sg>0?.16:-.14),this.air*.8);
      if(rd){if(rd.F){const q=rd.F[sd];T.set(q[0],q[1],q[2])}else T.set(sg*rd.f[0],rd.f[1]+this.footY*.6,rd.f[2])}
      const pole=rd?th.set(sg*.42,P[sd+'tl'].y+.05,P[sd+'tl'].z+.9):th.set(P[sd+'tl'].x+sg*(.05+cr*.18+sit*.06)+dx*.1,P[sd+'tl'].y-.15,P[sd+'tl'].z+.8);
      this.limb(sd+'tl',sd+'sl',sd+'ft',this.len.tl,this.len.sl,T,pole,nY,X);
      W[sd+'ft'].setFromEuler(eu(tp*mv*(1-sit)+this.air*.5,hipYaw*.6+sg*.16*(1-mv)+(sg<0?-.18*this.aim*(1-mv):0),0));if(rd)W[sd+'ft'].setFromEuler(eu(rd.fk,0,0));
    }
    // kollar
    if(this.gun&&s.cls&&(!rd||rd.gn))this.gunArms(dt,s,mv,run,swing,bob);else this.freeArms(dt,s,mv,run,ph,sit);this.sopaGor(s.yum&&s.yum.s?1:0);
    this.twist('L');this.twist('R');this.apply();
  }
  freeArms(dt,s,mv,run,ph,sit){
    const P=this.p,k=this.k;
    for(const sd of ['L','R']){
      const sg=sd==='L'?1:-1,sw=Math.sin(ph*Math.PI*2+(sg>0?Math.PI:0)+.2)*mv,S=P[sd+'ua'];
      const T=tf.set(S.x+sg*lerp(.10,.05,run)*k,S.y-lerp(.52,.30,run)*k+Math.max(0,sw)*.10*run,S.z+(.05+sw*lerp(.20,.30,run)+run*.14)*k);
      let fx=tg.set(sg*-.05,-1,.25+run*1.4+sw*.3),pl=th.set(-sg,-.05,.1);
      let curl=.35+run*.6;
      if(sit>.01){T.lerp(ti.set(sg*.15*k,.80*k,.36*k),sit);fx.lerp(tj.set(-sg*.35,.05,1),sit);pl.lerp(tk.set(-sg*.35,-1,0),sit)}
      if(s.type){const j=Math.sin(this.t*(sd==='L'?9:11))*.012;T.set(sg*.12*k,P.chest.y+.02+j,P.chest.z+.42*k);fx.set(-sg*.25,-.1,1);pl.set(0,-1,-.1)}
      if(s.phone&&sd==='R'){T.set(-.06*k,P.head.y+.06*k,P.head.z+.09*k);fx.set(.25,1,.2);pl.set(.9,-.2,-.35);curl=1.0}
      if(s.dans){const j=this.t*4.4+(sg>0?0:Math.PI);T.set(sg*(.30+.07*Math.sin(j*.5))*k,P.chest.y+(.02+.13*Math.sin(j))*k,P.chest.z+(.26+.05*Math.cos(j))*k);fx.set(-sg*.35,.7,.6);pl.set(-sg*.6,.1,.7);curl=.7}
      if(s.sar!=null){const u=s.sar,w=s.sarK?1:0;T.lerp(ti.set(sg*(.20-.09*u)*k,P.chest.y+(w?.17+.02*sg:-.10+.05*sg)*k,P.chest.z+(.30+.10*u)*k),Math.min(1,.5+u));fx.lerp(tj.set(-sg*.9,w?.25:.1,.5),Math.min(1,.5+u));pl.lerp(tk.set(-sg*.2,w?-.3:.1,-1),Math.min(1,.5+u));curl=.35}
      if(s.sig!=null&&sg<0){const u=s.sig;T.set(-.21*k,P.chest.y-.10*k,P.chest.z+.27*k);fx.set(.35,.45,.8);pl.set(.75,-.2,-.5);curl=.55;T.lerp(tj.set(-.085*k,P.head.y-.045*k,P.head.z+.155*k),u);fx.lerp(tk.set(.75,.62,-.12),u);pl.lerp(tk.set(.25,-.1,-1),u);if(s.ym){T.y-=.085*k*u;T.z+=.035*k*u;T.x-=.015*k*u}}
      if(s.cay!=null&&sg>0){const u=s.cay;T.set(.21*k,P.chest.y-.09*k,P.chest.z+.29*k);fx.set(-.30,.12,.95);pl.set(-.95,.05,-.3);curl=.95;T.lerp(tj.set(.06*k,P.head.y-.065*k,P.head.z+.175*k),u);fx.lerp(tk.set(-.55,.35,.55),u);pl.lerp(tk.set(-.75,.0,-.65),u)}
      if(s.selfi&&sg>0){T.set(.37*k,P.head.y-.10*k,P.head.z+.40*k);fx.set(-.2,.6,.8);pl.set(-.3,.2,1);curl=.75}
      if(s.surr){T.set(sg*.26*k,P.head.y+.20*k,P.head.z+.06);fx.set(-sg*.2,1,0);pl.set(0,0,1);curl=.1}
      if(s.reach&&sd==='R'){const r=s.reach;T.lerp(ti.set(-.10*k,P.chest.y+.05*k,P.chest.z+.55*k),r);fx.lerp(tj.set(0,.1,1),r);curl*=1-r}
      if(s.yum&&s.yum.s){this.sopaTut(s.yum.x,sg,T,fx,pl);curl=1.5}else if(s.yum){const y=s.yum,g0=y.g,q=sg>0?y.l:y.r,x=q>0?Math.sin(Math.min(1,q)*Math.PI):0;ti.set(sg*.13*k,P.chest.y+(.17+(sg>0?.02:0))*k,P.chest.z+(sg>0?.34:.25)*k);T.lerp(ti,g0);T.lerp(tj.set(sg*.02*k,P.chest.y+.20*k,P.chest.z+.66*k),x);fx.lerp(tj.set(-sg*.25,.75-.75*x,.55+.6*x),Math.max(g0,x));pl.lerp(tk.set(-sg*(1-x),-x,-.25),Math.max(g0,x));curl=lerp(curl,1.55,Math.max(g0,x))}
      if(s.klar){T.set(sg*.03*k,P.head.y-(sg>0?.17:.30)*k,P.head.z+(sg>0?.24:.33)*k);fx.set(-sg*.9,.15,.35);pl.set(0,.2,-1);curl=.75+Math.sin(this.t*(sg>0?17:13))*.18}
      if(s.oyna){const j=this.t*7.3;T.set(sg*(.40+.06*Math.sin(j))*k,P.chest.y+(.20+.10*Math.sin(j+sg))*k,P.chest.z+(.16+.05*Math.cos(j))*k);fx.set(sg*.35,.95,.25);pl.set(-sg*.5,0,1);curl=.25+.35*Math.max(0,Math.sin(j*2))}
      if(s.kavus){T.set(-sg*.10*k,P.chest.y-(.04+(sg>0?.05:0))*k,P.chest.z+(.20+(sg>0?.03:0))*k);fx.set(-sg,.12,.12);pl.set(0,0,-1);curl=.5}
      if(s.anlat){const j=this.t*2.6+(sg>0?1.7:0);T.lerp(ti.set(sg*(.17+.05*Math.sin(j))*k,P.chest.y-(.06-.07*Math.max(0,Math.sin(j*1.3)))*k,P.chest.z+.30*k),.85);fx.lerp(tj.set(-sg*.3,.45,1),.8);pl.lerp(tk.set(-sg*.4,.6,-.2),.8);curl=.35}
      if(s.wheel){T.set(sg*.17*k,P.chest.y-.02*k,P.chest.z+.40*k);fx.set(-sg*.4,.55,.8);pl.set(-sg*.4,-.4,.7);curl=1.3}
      if(s.ride){const h=s.ride.h;T.set(sg*h[0],h[1],h[2]);if(s.ride.g){fx.set(-sg*.22,-.12,1);pl.set(-sg*.12,-1,-.12);curl=1.35}else{fx.set(-sg*.75,-.1,.55);pl.set(-sg*.5,0,-1);curl=.6}}
      fx.normalize();const pole=s.ride?tl.set(S.x+sg*.55,S.y-.55,S.z-.05):tl.set(S.x+sg*(.35+(s.surr?.6:0)),S.y-.6,S.z-.55);
      this.limb(sd+'ua',sd+'fa',sd+'ha',this.len.ua,this.len.fa,T,pole,sd==='R'?nX:X,sd==='R'?Y:nY);
      this.handQ(sd,fx,pl.normalize());this.fingers(sd,curl,curl*.8,.3);
    }
  }
  // beyzbol sopası: sağ omuzda bekler, soldan savrulur (aktör uzayı: +Z ileri, +X sol)
  sopaTut(x,sg,T,fx,pl){const k=this.k,c=this.p.chest,q=this.sq||(this.sq={G:new THREE.Vector3(),U:new THREE.Vector3(),m:new THREE.Matrix4()});sopaYol(x,q.G,q.U);q.G.multiplyScalar(k).add(c);const U=q.U;fx.set(0,0,1);if(Math.abs(U.z)>.6)fx.set(sg*-.6,0,.25);fx.addScaledVector(U,-fx.dot(U)).normalize();pl.crossVectors(U,fx).multiplyScalar(sg>0?-1:1);T.copy(q.G).addScaledVector(U,(sg>0?-.095:0)*k).addScaledVector(fx,-.075*k).addScaledVector(pl,-.022*k)}
  sopaGor(on){let m=this.sopa;if(!on){if(m)m.visible=false;return}if(!m){m=this.sopa=sopaMesh();if(!m)return;this.group.add(m)}const q=this.sq;if(!q){m.visible=false;return}m.visible=this.so!==true||true;m.material=this.so?SOG:SOPA.mat;const U=q.U,k=this.k,X=new THREE.Vector3(1,0,0);if(Math.abs(U.x)>.9)X.set(0,0,1);X.addScaledVector(U,-X.dot(U)).normalize();const Z=new THREE.Vector3().crossVectors(X,U);m.matrix.makeBasis(X,U,Z).setPosition(q.G.x+U.x*.255*k,q.G.y+U.y*.255*k,q.G.z+U.z*.255*k);m.matrix.scale(new THREE.Vector3(k,k,k));m.matrixWorldNeedsUpdate=true}
  gunArms(dt,s,mv,run,swing,bob){
    const P=this.p,W=this.w,k=this.k,G=this.gun,D=G.def,a=this.aim;
    // silahın model uzayındaki duruşu (silah: -Z ileri)
    const E=ti.copy(P.head).add(tj.set(-.028,.085,.075).multiplyScalar(k).applyQuaternion(W.head));
    q1.setFromEuler(eu(-this.aimP,Math.PI,0,'YXZ')); // nişan
    const fwd=tj.set(0,Math.sin(this.aimP),Math.cos(this.aimP)),up=tk.set(0,Math.cos(this.aimP),-Math.sin(this.aimP));
    const A=tl.copy(E).addScaledVector(fwd,D.tpD*k).addScaledVector(up,-D.sight);
    const R=D.cls==='rifle';
    const B=tm.copy(P.chest).add(tf.set(R?-.07:-.05,R?-.02:-.10,R?.24:.30).multiplyScalar(k));B.y+=bob*.012*mv;B.x+=swing*.02*mv;
    q2.setFromEuler(eu(R?.62+run*.1:.95,Math.PI+(R?.75:.25)+swing*.05*mv,R?.25:0,'YXZ'));
    if(R)B.x-=.05;
    A.lerp(B,1-a);q1.slerp(q2,1-a);
    A.addScaledVector(fwd,-(G.kick||0)*.05);q2.setFromAxisAngle(X,(G.kick||0)*.10);q1.multiply(q2);
    this.gunM.compose(A,q1,tf.set(1,1,1));
    G.group.matrix.copy(this.gunM);G.group.matrixWorldNeedsUpdate=true;
    this.solveHands(G,this.gunM,.55);
  }
  // Eller silaha: hem üçüncü hem birinci şahısta kullanılır
  solveHands(G,M,elb=.5){
    const P=this.p,D=G.def,tr=G.hand(); // tr:{L:{p,f,n,c},R:{...}} silah uzayında
    mr.multiplyMatrices(M,G.actM);
    for(const sd of ['R','L']){
      const h=tr[sd],sg=sd==='L'?1:-1;const T=tf.copy(h.p).applyMatrix4(mr);
      const f=tg.copy(h.f).transformDirection(mr),n=th.copy(h.n).transformDirection(mr);
      const S=P[sd+'ua'];const pole=to.set(S.x+sg*elb*(sd==='R'?1:.75),S.y-.75,S.z-.05);
      this.limb(sd+'ua',sd+'fa',sd+'ha',this.len.ua,this.len.fa,T,pole,sd==='R'?nX:X,sd==='R'?Y:nY);
      this.handQ(sd,f,n);this.fingers(sd,h.c,h.i,h.t);
    }
  }
  // birinci şahıs kolları: kamera uzayı (kamera -Z bakar)
  fpArms(G,gunM){
    const W=this.w,o=this.lib.off;q0.setFromEuler(eu(0,Math.PI,0));
    for(const n of this.lib.names)W[n].copy(q0);
    const c=this.p.chest.set(0,-.44,.10);this.p.hips.set(0,-1.1,0);
    this.p.Rua.set(.19,-.235,.06);this.p.Lua.set(-.17,-.235,.04);
    // kemik konumu üst kemikten geldiği için göğsü omuzlara göre kaydırıyoruz
    const L=this.lib;this.fpFix=true;
    const T={R:v(),L:v()},tr=G.hand();mr.multiplyMatrices(gunM,G.actM);
    for(const sd of ['R','L']){
      const h=tr[sd];const S=this.p[sd+'ua'],Tt=tf.copy(h.p).applyMatrix4(mr),f=tg.copy(h.f).transformDirection(mr),n=th.copy(h.n).transformDirection(mr);
      // kol yetişmezse omzu ileri al
      const d=Tt.distanceTo(S),mx=(this.len.ua+this.len.fa)*.94;if(d>mx)S.lerp(Tt,1-mx/d);
      const pole=to.set(S.x+(sd==='R'?.55:-.45),S.y-.7,S.z+.25);
      this.limb(sd+'ua',sd+'fa',sd+'ha',this.len.ua,this.len.fa,Tt,pole,sd==='R'?nX:X,sd==='R'?Y:nY);
      this.handQ(sd,f,n);this.fingers(sd,h.c,h.i,h.t);this.twist(sd);
    }
    for(const n of L.names){const B=this.bones[n],Pn=L.par[n];if(!Pn){B.position.set(0,0,0);B.quaternion.identity();continue}
      if(/ua$/.test(n)){B.quaternion.copy(W[n]);B.position.copy(this.p[n]).sub(ti.set(0,0,0));
        // ana zincir kimlik dönüşünde: hips..chest sıfır
        B.position.sub(this._cp||(this._cp=v()));}
      else if(/^(spine|chest|neck|head)$/.test(n)||/^[LR](tl|sl|ft)$/.test(n)){B.quaternion.identity();if(n==='spine'||n==='chest')B.position.set(0,0,0)}
      else B.quaternion.copy(W[Pn]).invert().multiply(W[n]);}
  }
  // ---- ragdoll: verlet
  die(ix=0,iz=0,force=2,floor=0){
    this.group.updateMatrixWorld();const P=this.p,N=['hips','chest','head','Lua','Rua','Lfa','Rfa','Lha','Rha','Ltl','Rtl','Lsl','Rsl','Lft','Rft'];
    const pt={},pr={};for(const n of N){pt[n]=P[n].clone();pr[n]=P[n].clone()}
    pt.head.y+=.10;pr.head.y+=.10;
    const c=[],add=(a,b,s=1,mn=0)=>c.push([a,b,pt[a].distanceTo(pt[b]),s,mn]);
    const o=this.lib.off;
    for(const s of 'LR'){c.push([s+'ua',s+'fa',this.len.ua,1,0],[s+'fa',s+'ha',this.len.fa,1,0],[s+'tl',s+'sl',this.len.tl,1,0],[s+'sl',s+'ft',this.len.sl,1,0]);add('chest',s+'ua');add('hips',s+'tl');add('hips',s+'ua');add('chest',s+'tl');add('head',s+'ua',.6)}
    add('Lua','Rua');add('Ltl','Rtl');add('hips','chest');add('chest','head');add('hips','head',.35);
    c.push(['Lft','Rft',.16,1,1],['Lsl','Rsl',.16,1,1],['Lha','chest',.22,1,1],['Rha','chest',.22,1,1],['Lft','Ltl',.38,1,1],['Rft','Rtl',.38,1,1],['Lha','Rha',.14,1,1]);
    const q=this.group.quaternion.clone().invert(),im=v(ix,0,iz).applyQuaternion(q);
    const vs=1/60;for(const n of N){const h=n==='head'||n==='chest'||/ua$/.test(n)?1:n==='hips'?.55:/ft$/.test(n)?-.12:.35;
      pr[n].x-=(im.x*force*h+this.mvx*.9+(Math.random()-.5)*.5)*vs;pr[n].z-=(im.z*force*h+this.mvz*.9+(Math.random()-.5)*.5)*vs;pr[n].y-=(h>0.5?.5:0)*vs}
    const sd=Math.random()<.5?1:-1;pr.Lsl.z-=.5*vs*sd;pr.Rsl.z+=.3*vs*sd;
    this.rag={N,pt,pr,c,t:0,floor:floor,done:false,acc:0};
    if(this.gun){this.gun.group.visible=false}if(this.sopa)this.sopa.visible=false
  }
  ragStep(dt){
    const r=this.rag;r.t+=dt;if(r.done)return;r.acc+=Math.min(dt,.05);let it=0;
    while(r.acc>1/60&&it<4){r.acc-=1/60;it++;
      const R={head:.10,hips:.11,chest:.12};
      for(const n of r.N){const p=r.pt[n],o=r.pr[n],f=r.floor+(R[n]||.055);const gr=p.y<=f+.012;const fr=gr?.72:.985;
        const x=(p.x-o.x)*fr,y=(p.y-o.y)*.985,z=(p.z-o.z)*fr;o.copy(p);p.x+=x;p.y+=y-9.8/3600;p.z+=z;if(p.y<f){p.y=f}}
      for(let i=0;i<7;i++)for(const [a,b,l,s,mn] of r.c){const A=r.pt[a],B=r.pt[b];t0.subVectors(B,A);const d=t0.length()||1e-4;if(mn&&d>l)continue;t0.multiplyScalar((d-l)/d*.5*s);A.add(t0);B.sub(t0);
        const fa=r.floor+(R[a]||.055),fb=r.floor+(R[b]||.055);if(A.y<fa)A.y=fa;if(B.y<fb)B.y=fb}
      if(this.collide&&r.t<1.2)this.collide(r);
    }
    if(r.t>3.2)r.done=true;
    const p=r.pt,W=this.w,P=this.p;
    const upv=t0.subVectors(p.chest,p.hips).normalize().clone(),lt=t1.subVectors(p.Lua,p.Rua).normalize().clone();
    basisQ(W.chest,Y,X,upv,lt);lt.subVectors(p.Ltl,p.Rtl).normalize();basisQ(W.hips,Y,X,upv,lt);W.spine.copy(W.hips).slerp(W.chest,.5);
    lt.subVectors(p.Lua,p.Rua).normalize();const hv=t0.subVectors(p.head,p.chest).normalize().clone();basisQ(W.head,Y,X,hv,lt);W.neck.copy(W.chest).slerp(W.head,.5);
    P.hips.copy(p.hips);for(const n of ['spine','chest','neck','head'])this.at(n);
    for(const s of 'LR'){
      this.at(s+'ua');this.at(s+'tl');const sg=s==='L'?1:-1;
      const seg=(a,b,c,d0,h0,bend)=>{const u=tf.subVectors(p[b],p[a]).normalize(),l=tg.subVectors(p[c],p[b]).normalize(),h=th.crossVectors(u,l);if(h.lengthSq()<.004)h.copy(h0).applyQuaternion(W[bend]);h.normalize();const f=ti.copy(h0).applyQuaternion(W[bend]);if(h.dot(f)<0)h.negate();basisQ(W[a],d0,h0,u,h);basisQ(W[b],d0,h0,l,h)};
      seg(s+'ua',s+'fa',s+'ha',s==='R'?nX:X,s==='R'?Y:nY,'chest');W[s+'ha'].copy(W[s+'fa']);this.fingers(s,.5,.4,.2);this.twist(s);
      seg(s+'tl',s+'sl',s+'ft',nY,X,'hips');W[s+'ft'].copy(W[s+'sl']).multiply(q0.setFromAxisAngle(X,.35));
    }
    this.apply();
  }
}
const E1=new THREE.Euler();function eu(x,y,z,o='YXZ'){return E1.set(x,y,z,o)}
const tf=v(),tg=v(),th=v(),ti=v(),tj=v(),tk=v(),tl=v(),tm=v(),to=v(),mr=new M4();
