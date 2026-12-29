// Denizin sınırı: hem harita kurulurken hem zemin çizilirken kullanılır
export const SX=-1476,Z0=-268,Z1=24,HX=-1571,EG=2.2,DY=-1.25;
// deniz sınırı: içeride dikdörtgen, haritanın dışında iki yana açılır
export const ek=x=>Math.max(0,HX-x)*EG;export const denizde=(x,z,m=0)=>x<SX+m&&z>Z0-m-ek(x)&&z<Z1+m+ek(x);
export const DENIZ_GLSL=`{float e=max(0.,${HX.toFixed(1)}-vBp.x)*${EG.toFixed(1)};if(vBp.y<.3&&vBp.x<${SX.toFixed(1)}&&vBp.z>${Z0.toFixed(1)}-e&&vBp.z<${Z1.toFixed(1)}+e)discard;}`;
