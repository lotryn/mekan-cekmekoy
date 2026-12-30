// Hafif görüntü: ekran kartı zayıf bilgisayarda gölgelendirici, geometri ve doku yükünü kökten azaltır. Açılışta karar verilir.
import * as THREE from 'three';import {S} from './settings.js';
// SEV 2: en hafif, SEV 1: dahili ekran kartı (gölgeli, kenarları düzgün), 0: normal
export const SEV=S.pre==='hafif'?2:S.pre==='dahili'?1:0,HAF=SEV===2,ORT=SEV===1,SADE=SEV>0;export const LK=HAF?.45:ORT?.62:1;
if(SADE){const C=THREE.ShaderChunk,k='lights_physical_pars_fragment',o=C[k];const n=o.replace(/#define RE_Direct\s+RE_Direct_Physical/,'#define RE_Direct RE_Direct_Hafif');
  if(n!==o){const i=n.indexOf('#define RE_Direct RE_Direct_Hafif');C[k]=n.slice(0,i)+`void RE_Direct_Hafif(const in IncidentLight L,const in vec3 gp,const in vec3 gn,const in vec3 gv,const in vec3 gc,const in PhysicalMaterial m,inout ReflectedLight r){float d=saturate(dot(gn,L.direction));if(d*(L.color.r+L.color.g)<=1e-4)return;vec3 e=d*L.color;float p=mix(140.,3.,m.roughness);r.directSpecular+=e*m.specularColor*pow(saturate(dot(gn,normalize(L.direction+gv))),p)*(p+2.)*.035;r.directDiffuse+=e*m.diffuseContribution*.3183;}
`+n.slice(i)}
  {const q='lights_fragment_begin';let l=C[q];for(const[n,f]of[['pointLight','getPointLightInfo'],['spotLight','getSpotLightInfo']]){const a=l.indexOf(f+'( '+n+','),e='material, reflectedLight );',b=l.indexOf(e,a);if(a<0||b<0)continue;l=l.slice(0,a)+'if('+n+'.color.r>1e-4){'+l.slice(a,b+e.length)+'}'+l.slice(b+e.length)}C[q]=l}
  // en hafif: çevre ışığı küp dokudan değil iki renkten, yansıma tek denklemle
  if(HAF){const W=(a,b,c)=>{if(!C[a].includes(b))console.warn('hafif',a);C[a]=C[a].replace(b,c)};
    W('lights_fragment_begin','irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );','');
    W('lights_fragment_begin','material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;','{float q=1.-dotNVms,r=material.roughness;q*=q;material.dfg=vec2(1.-.42*r-.35*q*q,q*q*(1.-r)*.75+.015);}');
    W('lights_fragment_begin','material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );','material.multiScatteringCompensation=vec3(1.);');
    W('lights_physical_fragment','vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );','');W('lights_physical_fragment','float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );','float geometryRoughness=0.;');W('lights_physical_fragment','material.roughness += geometryRoughness;','');
    const c=C.envmap_physical_pars_fragment;C.envmap_physical_pars_fragment='';C.lights_pars_begin+=`
#ifdef USE_ENVMAP
#if NUM_HEMI_LIGHTS > 0
vec3 getIBLIrradiance(const in vec3 n){return mix(hemisphereLights[0].groundColor,hemisphereLights[0].skyColor,.5+.5*dot(n,hemisphereLights[0].direction))*envMapIntensity;}
vec3 getIBLRadiance(const in vec3 v,const in vec3 n,const in float r){float t=dot(reflect(-v,n),hemisphereLights[0].direction),e=.07+.9*r;return mix(hemisphereLights[0].groundColor,hemisphereLights[0].skyColor*(1.15-.3*max(t,0.)),smoothstep(-e,e,t))*envMapIntensity*.3183;}
#else
#define HEMI_YOK
#endif
#endif
#ifdef HEMI_YOK
`+c+`
#endif
`;
    const n2=C[k].replace('#define RE_IndirectDiffuse\t\tRE_IndirectDiffuse_Physical','#define RE_IndirectDiffuse RE_InD_H').replace('#define RE_IndirectSpecular\t\tRE_IndirectSpecular_Physical','#define RE_IndirectSpecular RE_InS_H');
    if(n2.includes('RE_InD_H')&&n2.includes('RE_InS_H')){const i=n2.indexOf('#define RE_IndirectDiffuse RE_InD_H');C[k]=n2.slice(0,i)+`
void RE_InD_H(const in vec3 irr,const in vec3 gp,const in vec3 gn,const in vec3 gv,const in vec3 gc,const in PhysicalMaterial m,inout ReflectedLight r){r.indirectDiffuse+=irr*m.diffuseContribution*.3183;}
void RE_InS_H(const in vec3 rad,const in vec3 irr,const in vec3 ccr,const in vec3 gp,const in vec3 gn,const in vec3 gv,const in vec3 gc,const in PhysicalMaterial m,inout ReflectedLight r){
#ifdef USE_CLEARCOAT
clearcoatSpecularIndirect+=ccr*EnvironmentBRDF(gc,gv,m.clearcoatF0,m.clearcoatF90,m.clearcoatRoughness);
#endif
r.indirectSpecular+=rad*(m.specularColorBlended*m.dfg.x+m.dfg.y);r.indirectDiffuse+=irr*m.diffuseContribution*.3183;}
`+n2.slice(i)}else console.warn('hafif isik');}
  // dokular: yarı boy; haritalar ve tabelalar olduğu gibi
  const L=THREE.TextureLoader.prototype,yk=L.load;L.load=function(u,ok,pr,er){const m=(HAF?/(^|\/)(c|w|lm)_[^/]*$/:/(^|\/)w_[^/]*$/).test(u);return yk.call(this,u,t=>{if(m){const i=t.image,b=Math.max(i.width,i.height),mx=ORT?Math.min(b,1024):/\/w_/.test(u)?(b>1100?b/2.7:b/2):b/2;if(b>300&&mx<b){const f=mx/b,c=document.createElement('canvas');c.width=Math.max(1,Math.round(i.width*f));c.height=Math.max(1,Math.round(i.height*f));c.getContext('2d').drawImage(i,0,0,c.width,c.height);t.image=c;t.needsUpdate=true}}ok&&ok(t)},pr,er)}}
export const KAM={x:1e6,z:1e6,y:0,ac:0,k:1};
// ekranda birkaç noktadan küçük kalan sabit eşyalar hiç çizilmez. userData.mes: en çok görülme mesafesi, userData.tut: hep çiz
{const E=HAF?[.013,.022]:ORT?[.009,.015]:[.0035,.006],P=THREE.Frustum.prototype,eski=P.intersectsObject,B=new THREE.Sphere();P.intersectsObject=function(o){if(KAM.ac&&!o.isSkinnedMesh&&!o.isInstancedMesh){const u=o.userData,m=o.material;if(!u.tut&&m&&(m.isMeshStandardMaterial||m.isShaderMaterial)&&!m.transparent&&o.geometry){const g=o.geometry;if(g.boundingSphere===null)g.computeBoundingSphere();B.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);const r=B.radius,d=Math.hypot(B.center.x-KAM.x,B.center.y-KAM.y,B.center.z-KAM.z)*KAM.k;if(d>r+6&&(r<d*E[r<4?1:0]||u.mes&&d-r>u.mes))return false}}return eski.call(this,o)}}
// // yakındaki arabayı ayrıntılı çizmek için
// gölgelendirici sadeleştirme: ayrıntı dalları derlemeden önce atılır
export const sade=s=>{if(SADE)s.fragmentShader=s.fragmentShader.replace(/uniform float ([^;]*?),uDet;/g,'uniform float $1;const float uDet=0.;').replace(/uniform float uDet;/g,'const float uDet=0.;')};
// ---- gölge yerine ayak altı koyuluğu
let gm=null;const N=72,M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),p=new THREE.Vector3(),b=new THREE.Vector3();
export function lekeler(sahne,L){if(!gm){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),r=x.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'rgba(0,0,0,.62)');r.addColorStop(.55,'rgba(0,0,0,.40)');r.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=r;x.fillRect(0,0,64,64);const g=new THREE.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);gm=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),N);gm.frustumCulled=false;gm.renderOrder=1;sahne.add(gm)}
  let n=0;for(const[X,Y,Z,w,d,a]of L){if(n>=N)break;q.setFromEuler(e.set(0,a,0));gm.setMatrixAt(n++,M.compose(p.set(X,Y+.035,Z),q,b.set(w,1,d)))}gm.count=n;gm.visible=n>0;gm.instanceMatrix.needsUpdate=true}
export const lekeKapat=()=>{if(gm)gm.visible=false};
