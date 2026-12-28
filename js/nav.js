// Yol bulma: çatışma alanı çevresinde 0,5 m ızgara, A*
import {city} from './city.js';
const C=.5;
export class Nav{
  constructor(){this.n=0;this.q=[]}
  build(cx,cz,R=70){const n=this.n=Math.ceil(2*R/C);this.x0=cx-R;this.z0=cz-R;this.cx=cx;this.cz=cz;this.R=R;const b=this.b=new Uint8Array(n*n);
    const seen=new Set();for(let x=cx-R;x<cx+R;x+=10)for(let z=cz-R;z<cz+R;z+=10)city.solid.near(x,z,10,s=>{if(seen.has(s))return;seen.add(s);if(s.y0>1.4||s.y1<.45||s.door)return;const L=Math.hypot(s.x1-s.x0,s.z1-s.z0),k=Math.ceil(L/.22)+1,r=.33;for(let i=0;i<=k;i++){const px=s.x0+(s.x1-s.x0)*i/k,pz=s.z0+(s.z1-s.z0)*i/k;for(let gx=Math.floor((px-r-this.x0)/C);gx<=(px+r-this.x0)/C;gx++)for(let gz=Math.floor((pz-r-this.z0)/C);gz<=(pz+r-this.z0)/C;gz++){if(gx<0||gz<0||gx>=n||gz>=n)continue;const dx=this.x0+(gx+.5)*C-px,dz=this.z0+(gz+.5)*C-pz;if(dx*dx+dz*dz<r*r)b[gz*n+gx]=1}}});
    this.bolge();this.g=new Float32Array(n*n);this.f=new Int32Array(n*n);this.st=new Uint32Array(n*n);this.ep=0}
  // sokaktan yürüyerek varılabilen yerler: kapalı bina içleri ve avlular dışarıda kalır
  bolge(){const n=this.n,b=this.b,N=n*n,id=new Uint16Array(N),q=new Int32Array(N);let c=0,en=0,ei=0;for(let s=0;s<N;s++){if(b[s]||id[s])continue;c++;let h=0,t=0;q[t++]=s;id[s]=c;while(h<t){const i=q[h++],x=i%n;let j;if(x+1<n&&!b[j=i+1]&&!id[j]){id[j]=c;q[t++]=j}if(x>0&&!b[j=i-1]&&!id[j]){id[j]=c;q[t++]=j}if((j=i+n)<N&&!b[j]&&!id[j]){id[j]=c;q[t++]=j}if((j=i-n)>=0&&!b[j]&&!id[j]){id[j]=c;q[t++]=j}}if(t>en){en=t;ei=c}}this.an=id;this.ei=ei}
  acik(x,z){return this.in(x,z)&&this.an[this.id(x,z)]===this.ei}
  snapA(x,z){if(this.acik(x,z))return[x,z];for(let r=1;r<60;r++)for(let a=0;a<r*7;a++){const t=a/(r*7)*6.283,px=x+Math.cos(t)*r*C,pz=z+Math.sin(t)*r*C;if(this.acik(px,pz))return[px,pz]}return null}
  in(x,z){return this.n&&Math.abs(x-this.cx)<this.R-1&&Math.abs(z-this.cz)<this.R-1}
  id(x,z){return Math.floor((z-this.z0)/C)*this.n+Math.floor((x-this.x0)/C)}
  free(x,z){return this.in(x,z)&&!this.b[this.id(x,z)]}
  snap(x,z){if(this.free(x,z))return[x,z];for(let r=1;r<9;r++)for(let a=0;a<r*8;a++){const t=a/(r*8)*6.283,px=x+Math.cos(t)*r*C,pz=z+Math.sin(t)*r*C;if(this.free(px,pz))return[px,pz]}return null}
  line(ax,az,bx,bz){const d=Math.hypot(bx-ax,bz-az),k=Math.ceil(d/.3);for(let i=0;i<=k;i++)if(!this.free(ax+(bx-ax)*i/k,az+(bz-az)*i/k))return false;return true}
  path(ax,az,bx,bz,lim=9000){if(!this.in(ax,az)||!this.in(bx,bz))return null;const A=this.snap(ax,az),B=this.snap(bx,bz);if(!A||!B)return null;if(this.line(A[0],A[1],B[0],B[1]))return[[B[0],B[1]]];
    const n=this.n,s=this.id(...A),e=this.id(...B),ep=++this.ep,g=this.g,f=this.f,st=this.st,ex=e%n,ez=(e/n)|0;const H=[],K=[];const push=(i,k)=>{let c=H.length;H.push(i);K.push(k);while(c){const p=(c-1)>>1;if(K[p]<=k)break;H[c]=H[p];K[c]=K[p];c=p}H[c]=i;K[c]=k};const pop=()=>{const r=H[0],i=H.pop(),k=K.pop(),l=H.length;if(l){let c=0;for(;;){let a=c*2+1;if(a>=l)break;if(a+1<l&&K[a+1]<K[a])a++;if(K[a]>=k)break;H[c]=H[a];K[c]=K[a];c=a}H[c]=i;K[c]=k}return r};
    const h=i=>{const dx=Math.abs(i%n-ex),dz=Math.abs(((i/n)|0)-ez);return Math.max(dx,dz)+.41*Math.min(dx,dz)};g[s]=0;st[s]=ep;f[s]=-1;push(s,h(s));let it=0,ok=false;
    while(H.length&&it++<lim){const c=pop();if(c===e){ok=true;break}const cx=c%n,cz=(c/n)|0;for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){if(!dx&&!dz)continue;const x=cx+dx,z=cz+dz;if(x<0||z<0||x>=n||z>=n)continue;const i=z*n+x;if(this.b[i])continue;if(dx&&dz&&(this.b[cz*n+x]||this.b[z*n+cx]))continue;const q=g[c]+(dx&&dz?1.414:1);if(st[i]!==ep||q<g[i]){st[i]=ep;g[i]=q;f[i]=c;push(i,q+h(i)*1.05)}}}
    if(!ok)return null;const P=[];let c=e;while(c!==-1){P.push([this.x0+(c%n+.5)*C,this.z0+(((c/n)|0)+.5)*C]);c=f[c]}P.reverse();const o=[P[0]];let i=0;while(i<P.length-1){let j=Math.min(P.length-1,i+40);while(j>i+1&&!this.line(P[i][0],P[i][1],P[j][0],P[j][1]))j--;o.push(P[j]);i=j}o.shift();return o}
}
