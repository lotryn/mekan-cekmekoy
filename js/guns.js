// Silahlar: modeller, kayıtlı animasyonlar, el tutuş noktaları
import * as THREE from 'three';
import {loadGlb} from './pak.js';
import {clamp,lerp,ss} from './chars.js';
const v=(x,y,z)=>new THREE.Vector3(x,y,z);
// cls, sınıf · dmg, hasar · rpm, atış hızı · mag, şarjör · auto, otomatik · spr, yayılma · kick, geri tepme · ads, nişan mesafesi · z, yakınlaştırma
export const GUNS={
 COLT:{name:'Colt 1911',tr:'Emektar tabanca',cls:'pistol',price:8000,dmg:30,rpm:330,mag:8,spr:.018,kick:1.0,sight:.0526,ads:.40,z:1.25,rng:60,snd:'p2'},
 G34:{name:'G34',tr:'Hafif ve hızlı 9mm',cls:'pistol',price:25000,dmg:26,rpm:430,mag:17,spr:.013,kick:.75,sight:.0535,ads:.42,z:1.25,rng:65,snd:'p1'},
 P30L:{name:'P30L',tr:'Dengeli, uzun namlulu',cls:'pistol',price:48000,dmg:32,rpm:400,mag:15,spr:.011,kick:.85,sight:.0449,ads:.42,z:1.3,rng:70,snd:'p1'},
 JW2011:{name:'Combat Master',tr:'Yarış ayarlı 2011',cls:'pistol',price:95000,dmg:36,rpm:480,mag:21,spr:.008,kick:.7,sight:.0466,ads:.42,z:1.35,rng:80,snd:'p2'},
 JWPITVIPER:{name:'Pit Viper',tr:'Seri atan canavar',cls:'pistol',price:160000,dmg:34,rpm:780,mag:21,auto:1,spr:.012,kick:.8,sight:.0466,ads:.42,z:1.3,rng:70,snd:'p2'},
 GLK:{name:'Glock 17',tr:'Şaşmaz, 17 mermilik iş gören',cls:'pistol',price:35000,dmg:28,rpm:450,mag:17,spr:.0125,kick:.72,sight:.0405,ads:.40,z:1.27,rng:66,snd:'p1'},
 UZI:{name:'Uzi',tr:'Tek elle bile sıkılan makineli',cls:'pistol',price:120000,dmg:19,rpm:950,mag:32,auto:1,spr:.021,kick:.55,sight:.0965,ads:.42,z:1.2,rng:60,snd:'p1'},
 UZIA:{name:'Altın Uzi',tr:'Altın kaplama, saniyede 18 mermi',cls:'pistol',price:380000,dmg:22,rpm:1080,mag:32,auto:1,spr:.018,kick:.55,sight:.066,ads:.42,z:1.2,rng:64,snd:'p2'},
 M4:{name:'M4 Pompalı',tr:'12 kalibre, dibinde dur',cls:'rifle',price:110000,dmg:15,pel:9,rpm:190,mag:7,shell:1,spr:.045,kick:2.1,sight:.080,ads:.30,z:1.2,rng:32,snd:'sg'},
 AK47:{name:'AK-47',tr:'Ağır vuruş, sert teper',cls:'rifle',price:190000,dmg:36,rpm:600,mag:30,auto:1,spr:.017,kick:1.25,sight:.0968,ads:.30,z:1.35,rng:120,snd:'r2'},
 SG:{name:'Kısa Çifte',tr:'İki namlu, iki fişek, dibinde biter',cls:'rifle',price:75000,dmg:18,pel:11,rpm:170,mag:2,shell:1,kir:1,spr:.060,kick:2.7,sight:.073,ads:.30,z:1.15,rng:34,snd:'sg'},
 KEL:{name:'Sarı Keleş',tr:'Dipçiksiz kısa Kalaşnikof. Çok seri atar, tek mermisi hafif',cls:'rifle',price:230000,dmg:26,rpm:900,mag:30,auto:1,spr:.0205,kick:.95,sight:.0905,ads:.32,z:1.3,rng:100,snd:'r2'},
 M4A:{name:'M4',tr:'Hızlı, isabetli, temiz nişangâh',cls:'rifle',price:340000,dmg:31,rpm:790,mag:30,auto:1,spr:.0095,kick:.78,sight:.1000,ads:.30,z:1.45,rng:135,snd:'r1'},
 FPS230:{name:'Karabina 230',tr:'Dengeli saldırı tüfeği',cls:'rifle',price:270000,dmg:30,rpm:720,mag:30,auto:1,spr:.011,kick:.85,sight:.1445,ads:.30,z:1.45,rng:130,snd:'r1'},
 TR1:{name:'TR-1 Dürbünlü',tr:'Uzaktan tek tek indir',cls:'rifle',price:420000,dmg:62,rpm:300,mag:20,spr:.004,kick:1.4,sight:.0905,ads:.26,z:3.2,scope:1,rng:260,snd:'r2'},
 AWP:{name:'AWP',tr:'Tek mermi, tek adam. Her atıştan sonra kolu çekilir',cls:'rifle',price:650000,dmg:150,rpm:46,mag:5,spr:.0022,kick:2.6,sight:.0756,ads:.34,z:5,scope:1,kur:1,rng:640,snd:'awp'},
};
export const ORDER=Object.keys(GUNS);
// yumruk: listelerde görünmez, yalnız kavgacı mahalleli kullanır
Object.defineProperty(GUNS,'YUM',{enumerable:false,value:{name:'Yumruk',cls:null,dmg:9,rpm:60,mag:1,spr:0,kick:0,rng:1.6,z:1,ads:.4,sight:.05,snd:'flesh'}});export const WI=w=>w==='YUM'?ORDER.length:ORDER.indexOf(w),WK=i=>i===ORDER.length?'YUM':ORDER[i];
// tutuş: silah uzayı (-Z ileri, +X sağ, +Y yukarı). R bilek, L bilek, m: namlu ucu, e: kovan atma
const GRIP={
 COLT:{R:[.019,-.040,.118],L:[-.034,-.060,.106],m:[0,.036,-.13],e:[.012,.035,.0],hz:.055},
 G34:{R:[.020,-.040,.130],L:[-.036,-.062,.118],m:[0,.032,-.13],e:[.014,.035,.01],hz:.07},
 P30L:{R:[.019,-.038,.122],L:[-.035,-.060,.110],m:[0,.022,-.165],e:[.012,.03,.0],hz:.06},
 JW2011:{R:[.021,-.034,.128],L:[-.037,-.056,.116],m:[0,.022,-.13],e:[.014,.03,.02],hz:.07},
 JWPITVIPER:{R:[.021,-.034,.128],L:[-.037,-.056,.116],m:[0,.022,-.14],e:[.014,.03,.02],hz:.07},
 M4:{R:[.022,-.035,.205],L:[-.070,-.052,-.255],m:[0,.036,-.60],e:[.03,.045,-.02],hz:-.25},
 AK47:{R:[.021,-.068,.138],L:[-.068,-.045,-.285],m:[0,.052,-.56],e:[-.02,.055,-.09],hz:-.25},
 GLK:{R:[.020,-.040,.130],L:[-.036,-.062,.118],m:[0,.023,-.068],e:[.012,.03,.03],hz:.07},
 UZI:{R:[.021,-.040,.122],L:[-.038,-.062,.110],m:[0,.040,-.078],e:[.02,.05,.06],hz:.07},
 UZIA:{R:[.021,-.040,.122],L:[-.044,-.062,.110],m:[0,.023,-.102],e:[.02,.04,.05],hz:.07},
 KEL:{R:[.021,-.068,.138],L:[-.068,-.045,-.275],m:[0,.027,-.405],e:[.02,.05,-.08],hz:-.25},
 M4A:{R:[.021,-.050,.128],L:[-.066,-.040,-.255],m:[0,.034,-.472],e:[.03,.040,-.02],hz:-.2},
 SG:{R:[.021,-.055,.175],L:[-.066,-.075,-.250],m:[0,.032,-.385],e:[.0,.04,.05],hz:-.2},
 FPS230:{R:[.021,-.055,.120],L:[-.070,-.020,-.300],m:[0,.052,-.58],e:[-.03,.075,-.05],hz:-.3},
 TR1:{R:[.021,-.078,.215],L:[-.070,-.048,-.170],m:[0,.018,-.45],e:[.03,.02,.07],hz:-.2},
 AWP:{R:[.021,-.070,.150],L:[-.066,-.052,-.215],m:[0,.024,-.80],e:[.03,.035,-.02],hz:-.2},
};
// kendi çizimleri: 2 = kabartma haritası da var
const YENI={GLK:2,UZIA:2,SG:2,UZI:1,KEL:1,AWP:2};
const TPD={pistol:.50,rifle:.27};
export const ANIM={data:null};const MODELS={};
let mat=null;
export function gunMaterial(){ // renk + metal/pürüz köşe verisinden; ince yüzey dokusu
  if(mat)return mat;
  mat=new THREE.MeshStandardMaterial({vertexColors:true,metalness:1,roughness:1});
  mat.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 _mr;varying vec2 vMr;varying vec3 vOp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvMr=_mr;vOp=position;').replace('#include <color_vertex>','vColor=vec4(color.rgb*color.rgb,1.);');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec2 vMr;varying vec3 vOp;float hh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
    .replace('#include <roughnessmap_fragment>','float gn=ns(vOp*90.)*.6+ns(vOp*vec3(700.,700.,160.))*.4;float roughnessFactor=clamp(vMr.y*(.72+.42*gn),.12,1.);diffuseColor.rgb*=.86+.3*gn;')
    .replace('#include <metalnessmap_fragment>','float metalnessFactor=vMr.x;');
  };
  return mat;
}
export async function loadGuns(tick){
  const T=new THREE.TextureLoader();
  ANIM.data=await (await fetch('data/weapons.json')).json();
  await Promise.all(ORDER.map(async k=>{
    const g=await loadGlb(`w_${k}`);let m=gunMaterial();
    if(YENI[k]){const L=async(s,c)=>{const t=await T.loadAsync('data/w_'+k+s+'.jpg');if(c)t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;t.anisotropy=8;return t},[c,mr,n]=await Promise.all([L('',1),L('_m'),YENI[k]>1?L('_n'):null]);m=new THREE.MeshStandardMaterial({map:c,roughnessMap:mr,metalnessMap:mr,normalMap:n,roughness:1,metalness:1});if(k==='KEL')m.color.set('#d8c9a8');if(k==='GLK')m.color.setScalar(1.7);if(k==='AWP'){m.metalness=.62;m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor*.55+.38,.46,.92);')};m.normalScale.set(.7,.7)}}else if(k==='COLT'||k==='AK47'){const t=await T.loadAsync(`data/w_${k}.jpg`);t.colorSpace=THREE.SRGBColorSpace;t.flipY=k==='AK47'?false:false;t.anisotropy=8;m=new THREE.MeshStandardMaterial({map:t,roughness:k==='COLT'?.42:.62,metalness:k==='COLT'?.55:.25})}
    const parts={};g.scene.traverse(o=>{if(o.isMesh)parts[o.name]={geo:o.geometry,p0:o.position.clone()}});
    // uzaktakiler için tek parça
    const D=GUNS[k];D.id=k;D.grip=GRIP[k];D.tpD=TPD[D.cls];MODELS[k]={parts,mat:m};tick&&tick();
  }));
}
export let SOPA=null;export async function sopaYukle(){const T=new THREE.TextureLoader(),g=await loadGlb('w_SOP'),[c,r]=await Promise.all([T.loadAsync('data/w_SOP.jpg'),T.loadAsync('data/w_SOP_m.jpg')]);c.colorSpace=THREE.SRGBColorSpace;c.flipY=r.flipY=false;c.anisotropy=8;g.scene.traverse(o=>{if(o.isMesh)SOPA={geo:o.geometry,mat:new THREE.MeshStandardMaterial({map:c,roughnessMap:r,metalness:0,roughness:1})}})}
export const sopaMesh=()=>{if(!SOPA)return null;const m=new THREE.Mesh(SOPA.geo,SOPA.mat);m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;return m};
export const silahMat=()=>[...new Set([...Object.values(MODELS).map(m=>m.mat),...(SOPA?[SOPA.mat]:[])])];
export const caseGeo=()=>MODELS.G34.parts.case.geo;export const shellGeo=()=>MODELS.M4.parts.case.geo;
const N0=['fire','reload'];
const q=new THREE.Quaternion(),qa=new THREE.Quaternion(),qb=new THREE.Quaternion(),pv=v(0,0,0),one=v(1,1,1);
function samp(tr,st,f,p,qo){const n=tr.length/st;f=clamp(f,0,n-1);const i=Math.floor(f),j=Math.min(i+1,n-1),t=f-i,a=i*st,b=j*st;
  p.set(lerp(tr[a],tr[b],t),lerp(tr[a+1],tr[b+1],t),lerp(tr[a+2],tr[b+2],t));qa.set(tr[a+3],tr[a+4],tr[a+5],tr[a+6]);qb.set(tr[b+3],tr[b+4],tr[b+5],tr[b+6]);qo.copy(qa).slerp(qb,t);return st>7?tr[a+7]>0:true}
export class Gun{
  constructor(id,{fp=false}={}){
    this.id=id;const D=this.def=GUNS[id],M=MODELS[id];this.group=new THREE.Group();this.group.matrixAutoUpdate=false;this.inner=new THREE.Group();this.inner.matrixAutoUpdate=false;this.group.add(this.inner);
    this.parts={};for(const [n0,p] of Object.entries(M.parts)){let n=n0;if(n==='case')continue;const lo=n.startsWith('lo_');if(M.parts.lo_body){if(fp){if(lo)continue}else if(lo){n=n.slice(3)}else if(M.parts['lo_'+n])continue;if(!fp&&n0==='mag2'){}}const m=new THREE.Mesh(p.geo,M.mat);m.position.copy(p.p0);m.castShadow=!fp;m.receiveShadow=true;m.name=n;this.parts[n]=m;this.inner.add(m);if(/mag2|sh\d/.test(n))m.visible=false}
    this.p0=ANIM.data[id].info.p0;this.acts=ANIM.data[id].acts;this.act=null;this.tm=0;this.sp=1;this.kick=0;this.actM=new THREE.Matrix4();this.actAmt=fp?1:.55;
    this._h={R:{p:v(0,0,0),f:v(0,-.12,-1).normalize(),n:v(-1,0,0),c:1.25,i:.75,t:.55},L:{p:v(0,0,0),f:v(0,0,0),n:v(0,0,0),c:1,i:1,t:.4}};this.trig=0;
  }
  has(a){return !!this.acts[a]}
  play(a,speed=1,from=0){if(!this.acts[a])return 0;this.act=this.acts[a];this.actN=a;this.tm=from/30;this.sp=speed;return (this.act.n-1-from)/30/speed}
  stop(){this.act=null;this.reset()}
  reset(){this.actM.identity();this.inner.matrix.identity();this.inner.matrixWorldNeedsUpdate=true;for(const [n,m] of Object.entries(this.parts)){const p=this.p0[n];if(p)m.position.set(p[0],p[1],p[2]);m.quaternion.identity();m.visible=!/mag2|sh\d/.test(n)}}
  frame(){return this.act?this.tm*30:0}
  update(dt){
    this.kick=Math.max(0,this.kick-dt*(this.kick*14+.5));this.trig=Math.max(0,this.trig-dt*8);
    if(!this.act)return;this.tm+=dt*this.sp;const f=this.tm*30,t=this.act.t;
    if(f>=this.act.n-1){this.act=null;this.reset();return}
    samp(t.root,7,f,pv,q);const k=/fire/.test(this.actN)&&!this.def.kur?0:this.actAmt;pv.multiplyScalar(k);if(k<1)q.slerp(qa.identity(),1-k);
    this.actM.compose(pv,q,one);this.inner.matrix.copy(this.actM);this.inner.matrixWorldNeedsUpdate=true;
    for(const n in t){if(n==='root'||n==='case')continue;const m=this.parts[n];if(!m)continue;m.visible=samp(t[n],8,f,m.position,m.quaternion)}
  }
  // kurma kolu çekilirken sağ elin silah uzayındaki yer değiştirmesi
  kolEli(o){if(!this.def.kur||!this.act||!this.act.m||!this.act.m.KUR)return false;const f=this.tm*30,a=this.act.m.KUR,b=this.act.m.KUR_SON,w=ss(a-7,a,f)*(1-ss(b,b+7,f));if(w<=0)return false;
    const k=this.parts.bolt,c=v(.004,-.078,.082),p=v(.034,-.039,.011).applyQuaternion(k.quaternion).add(k.position).add(v(.004,.004,.012));q.setFromEuler(new THREE.Euler(-.18*w,.25*w,.75*w));
    o.compose(c.clone().lerp(p,w),q,one).multiply(new THREE.Matrix4().makeTranslation(-c.x,-c.y,-c.z));return true}
  // ellerin o anki hedefi (silah uzayı)
  hand(){
    const g=this.def.grip,h=this._h,R=h.R,L=h.L,pist=this.def.cls==='pistol';
    R.p.set(...g.R);R.i=.55+this.trig*.5;
    const sup=()=>{L.p.set(...g.L);if(pist){L.f.set(.10,-.35,-1);L.n.set(1,-.1,0);L.c=1.2;L.i=1.2;L.t=.3}else{L.f.set(1,.05,-.45);L.n.set(0,1,0);L.c=.95;L.i=.85;L.t=.1}};
    sup();
    if(this.act&&/reload/.test(this.actN)){
      const f=this.tm*30,n=this.act.n,t=this.act.t,m=this.act.m||{};
      const rel=m.OLD_MAG_RELEASE||Math.round(n*.33),seat=m.NEW_MAG_SEAT||m.NEW_MAG_IMPACT||Math.round(n*.62),sl=m.UPRIGHT_SLIDE_DISPLAY||m.COSMETIC_HANDLE_PULL||m.UPRIGHT_COSMETIC_HANDLE_DISPLAY||0;
      const sP=L.p.clone(),sF=L.f.clone(),sN=L.n.clone();const go=(p,fx,nx,w)=>{L.p.lerp(p,w);L.f.lerp(fx,w);L.n.lerp(nx,w)};
      if(this.def.shell){let best=null;for(const k of ['sh1','sh2','sh3'])if(this.parts[k]&&this.parts[k].visible)best=this.parts[k];
        const p=best?best.position.clone().add(v(-.02,-.03,.07)):v(-.05,-.20,.12);const w=ss(3,9,f)*(1-ss(n-14,n-6,f));this._lp=(this._lp||p.clone()).lerp(p,.35);if(this.def.kir){const q=this._lp.clone().add(v(-.105,-.05,-.03));go(q,v(.55,.05,-1),v(.15,1,0),w)}else go(this._lp,v(.15,.35,-1),v(.8,.6,0),w);L.c=.8}
      else{
        const mg=this.parts.mag,m2=this.parts.mag2,mp=this.p0.mag||[0,-.06,.06];const bot=v(mp[0]-.03,mp[1]-.075,mp[2]+.06),belt=v(-.12,-.34,.16);
        const ff=v(.25,.35,-1),nn=v(.75,.65,0);let p;
        if(f<rel)p=bot;else if(m2&&m2.visible&&f<=seat+1)p=m2.position.clone().add(v(-.03,-.06,.055));else if(f<seat)p=belt;else p=bot;
        if(!m2&&mg)p=mg.position.clone().add(v(-.03,-.075,.055));
        this._lp=(this._lp||p.clone());this._lp.lerp(p,f<rel?.4:.55);
        let w=ss(1,rel-2,f)*(1-ss(seat+2,seat+7,f));go(this._lp,ff,nn,w);
        if(sl&&f>seat){const s=this.parts.slide||this.parts.hand||this.parts.bolt;if(s){const wp=ss(seat+2,sl-1,f)*(1-ss(sl+2,sl+7,f));go(s.position.clone().add(pist?v(-.045,.035,.115):v(-.05,.02,.10)),v(.45,.1,-.8),v(.8,-.6,.1),wp)}}
        L.c=1.0;
      }
      void sP;void sF;void sN;
    }else this._lp=null;
    // kurma kolu: sağ el kabzadan kola gider, kaldırıp çeker, itip kilitler
    if(this.def.kur&&this.act&&this.act.m&&this.act.m.KUR&&this.parts.bolt){const f=this.tm*30,a=this.act.m.KUR,b=this.act.m.KUR_SON,w=ss(a-6,a-.5,f)*(1-ss(b,b+6,f));if(w>0){const o=this.parts.bolt,p=v(.034,-.039,.011).applyQuaternion(o.quaternion).add(o.position).add(v(.026,-.030,.088));R.p.lerp(p,w);R.i=lerp(R.i,1.15,w)}}
    L.f.normalize();L.n.addScaledVector(L.f,-L.n.dot(L.f)).normalize();R.n.set(-1,0,0);
    return h;
  }
}
