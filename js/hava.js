// Zaman ve hava: saat kurucuda akar, yağmur ara ara gelir; herkes aynı saati ve havayı görür
import * as THREE from 'three';
import {g,P,insideVen,rideCar} from './game.js';import {S} from './settings.js';import {Loop,play} from './audio.js';
export const HV={s:17.6,y:0,hd:0,t:260,w:0,sim:0};const R=Math.random;let mesh=null,lp=null,U=null,sm=0;
export const saatYazi=()=>{const h=Math.floor(HV.s)%24,m=Math.floor(HV.s%1*60/5)*5;return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')};
function kur(){const n=5200,p=new Float32Array(n*6),e=new Float32Array(n*2);for(let i=0;i<n;i++){const x=R(),y=R(),z=R();for(let k=0;k<2;k++){p[i*6+k*3]=x;p[i*6+k*3+1]=y;p[i*6+k*3+2]=z;e[i*2+k]=k}}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(p,3));G.setAttribute('e',new THREE.BufferAttribute(e,1));
  U={t:{value:0},c:{value:new THREE.Vector3()},k:{value:0},ic:{value:0},col:{value:new THREE.Color(.6,.65,.7)}};
  mesh=new THREE.LineSegments(G,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,vertexShader:`attribute float e;uniform float t,k,ic;uniform vec3 c;varying float a;void main(){vec3 B=vec3(26.,15.,26.);float h=fract(sin(dot(position.xz,vec2(91.7,37.3)))*4375.5);float sp=13.+6.*h;vec3 q=position*B;q.y-=t*sp;q.x+=t*1.6;q=mod(q-c,B)+c-B*vec3(.5,.42,.5);q.y+=e*(.30+.20*h);q.x-=e*.035;float d=length(q-cameraPosition);a=step(position.x*.61803+position.z*.38197,k*1.02)*(1.-smoothstep(8.,13.,d))*(ic>.5?smoothstep(2.4,3.2,d):smoothstep(.5,1.4,d))*(.35+.65*e);gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,fragmentShader:'varying float a;uniform vec3 col;void main(){if(a<.01)discard;gl_FragColor=vec4(col,a*.42);}'}));mesh.frustumCulled=false;mesh.renderOrder=6;g.gfx.scene.add(mesh)}
export function stepHava(dt){if(g.host){if(S.gun)HV.s=(HV.s+dt/120)%24;HV.t-=dt;if(HV.t<=0){HV.hd=HV.hd?0:(R()<.45?.55+R()*.45:0);HV.t=HV.hd?110+R()*130:200+R()*260}HV.y+=(HV.hd-HV.y)*(1-Math.exp(-dt/9))}else{HV.y+=((HV.ty||0)-HV.y)*(1-Math.exp(-dt/3));let d=(HV.ts??HV.s)-HV.s;if(d>12)d-=24;if(d<-12)d+=24;if(Math.abs(d)>.4)HV.s=HV.ts;else HV.s=(HV.s+d*Math.min(1,dt)+24)%24}
  if(HV.y<.004&&!HV.hd)HV.y=0;const hd=HV.y;HV.w=hd>HV.w?Math.min(hd,HV.w+dt/18):Math.max(hd,HV.w-dt/110);
  g.gfx.gun(HV.s,HV.y,HV.w,dt);if(HV.y>.01&&!mesh)kur();const iv=!!insideVen(P.x,P.z)&&!P.inCar;if(mesh){mesh.visible=HV.y>.01&&!iv;U.t.value=(U.t.value+dt)%600;U.c.value.copy(g.gfx.cam.position);U.k.value=HV.y;U.ic.value=P.inCar&&P.vfp&&rideCar()?.t===0?1:0;const l=.16+.62*(1-g.gfx.gece);U.col.value.setRGB(l*.92,l*.97,l)}
  if(HV.y>.01&&!lp)lp=new Loop('yagmur','amb',0);if(lp)lp.set(HV.y*(iv?.10:P.inCar&&P.vfp?.18:.30),1,iv?700:P.inCar&&P.vfp?2400:18000);
  sm-=dt;if(HV.y>.72&&sm<=0){sm=16+R()*34;if(R()<.7){g.gfx.simsek=1;play('gok',{g:.9,r:.8+R()*.4,d:.5+R()*2.2})}}}
export const havaPak=()=>[Math.round(HV.s*100),Math.round(HV.y*100)];
export const havaOku=a=>{if(Array.isArray(a)&&isFinite(+a[0])){HV.ts=+a[0]/100;HV.ty=Math.max(0,Math.min(1,+a[1]/100||0))}};
export function havaKur(s,y){if(s!=null)HV.s=s;if(y!=null){HV.hd=y;HV.t=y?160:240;if(!y)HV.y=Math.min(HV.y,.3)}}
