// Çiçek Mahallesi: alçak renkli evler, ferforje pencereler, çamaşır ipleri, kilimler, klarnet; burada herkes birbirini kollar
import * as THREE from 'three';
export const MH={x:550,z:-350,r:74,ad:'Çiçek Mahallesi',ip:null,yer:null};
export const inMah=(x,z,m=0)=>Math.hypot(x-MH.x,z-MH.z)<MH.r+m;
const rnd=s=>{let a=s*1103515245+12345|0;return()=>{a=Math.imul(a^a>>>15,a|1);a^=a+Math.imul(a^a>>>7,a|61);return((a^a>>>14)>>>0)/4294967296}};
export const MPAL=['#efe6d2','#f1ddb0','#e9b7a4','#a9d2cc','#c9b6dc','#bcd6a4','#f3d27a','#e6a58a','#9cc3dd','#f2e9dc','#e8c6cf'].map(c=>new THREE.Color(c));
const fr=x=>x-Math.floor(x);
export function mahSet(D){for(const b of D.b){if(b[0])continue;const f=b[5];let x=0,z=0;for(let i=0;i<f.length;i+=2){x+=f[i]/10;z+=f[i+1]/10}x/=f.length/2;z/=f.length/2;if(!inMah(x,z,-4))continue;const R=rnd(b[3]*7+3);b.mh=1;b[1]=R()<.62?2:R()<.7?1:3;b[2]=R()<.35?1:0;b[4]=b[4].replace(/2/g,'1')}}
// ---- küçük geometri
const KD=[0,0,235,0],DM=[0,150,120,0];
function rod(B,a,b,w,c,k=DM){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1;let u=Math.abs(d[1])/l>.8?[1,0,0]:[0,1,0];const s=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],sl=Math.hypot(...s);const S=s.map(v=>v/sl),T=[S[1]*d[2]-S[2]*d[1],S[2]*d[0]-S[0]*d[2],S[0]*d[1]-S[1]*d[0]].map(v=>v/l);
  const P=(q,i,j)=>[q[0]+(S[0]*i+T[0]*j)*w,q[1]+(S[1]*i+T[1]*j)*w,q[2]+(S[2]*i+T[2]*j)*w];const C=[[1,1],[1,-1],[-1,-1],[-1,1]];for(let i=0;i<4;i++){const p=C[i],q=C[(i+1)%4],n=[S[0]*(p[0]+q[0])/2+T[0]*(p[1]+q[1])/2,S[1]*(p[0]+q[0])/2+T[1]*(p[1]+q[1])/2,S[2]*(p[0]+q[0])/2+T[2]*(p[1]+q[1])/2];B.quad(P(a,...p),P(b,...p),P(b,...q),P(a,...q),n,c,k);B.quad(P(a,...q),P(b,...q),P(b,...p),P(a,...p),n.map(v=>-v),c,k)}}
const hx=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b].map(v=>Math.pow(v,1/2.2))};
const KUM=['#b3231d','#e8e2d2','#2f5a34','#e6cf6a','#2b4f8a','#d9d4cc','#c4577a','#3a3a3f','#e08a2c','#7fb7c4','#7a4a8c','#f0ede6'].map(hx);
// kumaş: ipten sarkan, dalgalı, iki yüzlü yüzey. o: ip üzerindeki orta nokta, u: ip yönü (birim, yatay), w,h
function kumas(B,o,u,w,h,c1,c2,R,{pat=0,flare=0,nx=4,ny=4}={}){const n=[u[2],0,-u[0]],ph=R()*6,am=.022+R()*.03;const P=(i,j)=>{const a=(i/nx-.5)*(w+flare*j/ny),v=j/ny,q=Math.sin(ph+i*1.9+v*2.2)*am*(.25+v)+Math.sin(ph*2+v*5)*.02*v;return[o[0]+u[0]*a+n[0]*q,o[1]-h*v,o[2]+u[2]*a+n[2]*q]};
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const c=pat===1?(j%2?c2:c1):pat===2?((i+j)%2?c2:c1):pat===3?(j===ny-1||j===0?c2:c1):c1,sh=.86+.18*Math.sin(ph+i*1.9+1.2),k=c.map(v=>v*sh),t=Math.cos(ph+i*1.9)*.35,N=[n[0]-u[0]*t,.05,n[2]-u[2]*t],l=Math.hypot(...N),m=N.map(v=>v/l);const a=P(i,j),b=P(i+1,j),d=P(i+1,j+1),e=P(i,j+1);B.quad(a,b,d,e,m,k,KD);B.quad(e,d,b,a,m.map(v=>-v),k,KD)}}
function giysi(B,o,u,R){const c=KUM[Math.floor(R()*12)],d=KUM[Math.floor(R()*12)],t=R();const A=(a,y=0)=>[o[0]+u[0]*a,o[1]+y,o[2]+u[2]*a];
  if(t<.24){kumas(B,o,u,.50,.66,c,d,R,{pat:R()<.4?1:0,nx:3});kumas(B,A(-.33,-.03),u,.17,.24,c,d,R,{nx:1,ny:2});kumas(B,A(.33,-.03),u,.17,.24,c,d,R,{nx:1,ny:2});return .92}
  if(t<.44){kumas(B,o,u,.40,.20,c,d,R,{nx:3,ny:1});kumas(B,A(-.105,-.2),u,.18,.74,c,d,R,{nx:1,ny:4});kumas(B,A(.105,-.2),u,.18,.74,c,d,R,{nx:1,ny:4});return .52}
  if(t<.60){kumas(B,o,u,.42,1.02,c,d,R,{pat:R()<.5?3:0,flare:.34});return .84}
  if(t<.80){kumas(B,o,u,.44,.78,c,d,R,{pat:1,ny:6});return .56}
  kumas(B,o,u,1.15,1.12,c,d,R,{pat:R()<.45?2:R()<.6?3:0,nx:6,ny:5});return 1.28}
function ip(B,a,b,sag,R,y=1){const L=Math.hypot(b[0]-a[0],b[2]-a[2]),u=[(b[0]-a[0])/L,0,(b[2]-a[2])/L],N=Math.max(3,Math.round(L/1.2)),P=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t];for(let i=0;i<N;i++)rod(B,P(i/N),P((i+1)/N),.006,[.75,.74,.70],KD);let s=.35+R()*.3;while(s<L-.75){const w0=.35,q=P(Math.min(.98,(s+w0)/L));const w=giysi(B,q,u,R);s+=w+.05+R()*(y?.18:.5)}}
function kilim(B,x,y,z,ux,uz,L,W,R){const px=-uz,pz=ux,a=KUM[[0,8,4,2,10][Math.floor(R()*5)]],c=KUM[[1,3,11][Math.floor(R()*3)]],d=KUM[[7,4,0][Math.floor(R()*3)]],n=Math.max(7,Math.round(L/.24));for(let i=0;i<n;i++){const s0=-L/2+L*i/n,s1=s0+L/n,A=(s,w)=>[x+ux*s+px*w,y+.012,z+uz*s+pz*w],c0=i===0||i===n-1?c:i%4===1?a:i%4===2?d:i%4===3?a:c;B.quad(A(s0,W/2),A(s1,W/2),A(s1,-W/2),A(s0,-W/2),[0,1,0],c0,KD);if(i%4===2)for(const o of[-.3,0,.3]){const m=(s0+s1)/2,q=L/n*.42,D=(s,w)=>[x+ux*s+px*w,y+.0135,z+uz*s+pz*w];B.quad(D(m-q,W*o),D(m,W*o+.10),D(m+q,W*o),D(m,W*o-.10),[0,1,0],c,KD)}}}
function tabure(B,x,z,ux,uz,R){const c=[.45,.29,.16],k=[8,0,170,0];B.box(x,.40,z,.34,.04,.34,ux,uz,[.62,.40,.22],k);for(const a of[-.13,.13])for(const b of[-.13,.13])B.box(x+ux*a+uz*b,0,z+uz*a-ux*b,.035,.40,.035,ux,uz,c,k,15);B.box(x,.16,z,.27,.03,.03,ux,uz,c,k);B.box(x,.16,z,.03,.03,.27,ux,uz,c,k)}
function saksi(B,x,y,z,R){const c=[[.70,.34,.20],[.85,.82,.76],[.25,.42,.60]][Math.floor(R()*3)];B.box(x,y,z,.24,.20,.24,1,0,c,[0,0,200,0]);const f=KUM[[0,6,8,3,11][Math.floor(R()*5)]];for(let i=0;i<7;i++){const a=R()*6.28,r=R()*.13,h=.10+R()*.22,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r,s=.06+R()*.05,ca=Math.cos(a*2)*s,sa=Math.sin(a*2)*s;for(const q of[[ca,sa],[-sa,ca]])for(const g of[1,-1])B.quad([X-q[0]*g,y+.18,Z-q[1]*g],[X+q[0]*g,y+.18,Z+q[1]*g],[X+q[0]*g*1.4,y+.2+h,Z+q[1]*g*1.4],[X-q[0]*g*1.4,y+.2+h,Z-q[1]*g*1.4],[0,.8,.6],[.20,.36,.13],KD);B.box(X,y+.18+h,Z,.05,.05,.05,1,0,f,KD,31)}}
// ---- bir karonun evleri
export function* evler(B,t,city){if(!MH.ip)ipler(city);
  for(const b of t.b){if(!b.mh)continue;yield;const I=b.inf,R=rnd(b[3]*3+17),n=b.pts.length,sd=b[3],g0=I.g0;let balk=0;
    for(let i=0;i<n;i++){const f=+b[4][i],a=b.pts[i],c=b.pts[(i+1)%n];const dx=c[0]-a[0],dz=c[1]-a[1],L=Math.hypot(dx,dz);if(L<2.4||f===3)continue;const nx=dz/L,nz=-dx/L,tx=nz,tz=-nx,fw=dx*tx+dz*tz>0,A=fw?a:c,P=(u,d,y)=>[A[0]+tx*u+nx*d,y,A[1]+tz*u+nz*d];
      const cols=Math.max(1,Math.floor((L-1)/(2.5+fr(sd*.31)*.9))),cw=L/cols,ww=Math.min(cw*.5-.28,.55+fr(sd*.71)*.40),kp=f===1&&L>4?Math.floor(cols*.5):-1;
      for(let ci=0;ci<cols;ci++){const u=(ci+.5)*cw;
        if(ci===kp){B.box(...P(u,.32,0),1.3,.10,.65,tx,tz,[.62,.60,.56],[11,0,220,0]);B.box(...P(u,.42,2.42),1.7,.07,.85,tx,tz,[.55,.30,.20],[7,0,200,0])}
        else if(R()<.8){ // ferforje korkuluk: altı şişkin
          const y0=g0+.86,y1=g0+2.44,W=ww+.06,cl=[[.12,.12,.13],[.86,.85,.82],[.16,.26,.20]][Math.floor(fr(sd*.17)*3)],nb=Math.max(5,Math.round(W*2/.15)),pr=[[y1,.05],[y0+.72,.07],[y0+.42,.20],[y0+.12,.23],[y0,.05]];
          for(let e=0;e<=nb;e++){const o=u-W+2*W*e/nb;for(let q=0;q<4;q++)rod(B,P(o,pr[q][1],pr[q][0]),P(o,pr[q+1][1],pr[q+1][0]),.0085,cl)}for(const q of[0,1,3,4])rod(B,P(u-W,pr[q][1],pr[q][0]),P(u+W,pr[q][1],pr[q][0]),.010,cl)}}
      // çanak ve kablo
      if(R()<.5){const u=L*(.2+R()*.6),y=g0+3+.2,o=P(u,.42,y+.35);rod(B,P(u,0,y),P(u,.40,y+.3),.016,[.4,.4,.4]);const c0=[.80,.79,.76];for(let e=0;e<10;e++){const a1=e/10*6.283,a2=(e+1)/10*6.283,Q=(r,an,d)=>[o[0]+tx*Math.cos(an)*r+nx*d,o[1]+Math.sin(an)*r*.92+d*.35,o[2]+tz*Math.cos(an)*r+nz*d];B.quad(Q(.03,a1,-.12),Q(.46,a1,.02),Q(.46,a2,.02),Q(.03,a2,-.12),[nx*.9,.3,nz*.9],c0,[0,60,150,0]);B.quad(Q(.03,a2,-.13),Q(.46,a2,.01),Q(.46,a1,.01),Q(.03,a1,-.13),[-nx,0,-nz],[.45,.45,.45],[0,60,150,0])}}
      if(R()<.7){let q=P(0,.03,g0+2.75);for(let e=1;e<=5;e++){const w=P(L*e/5,.03,g0+2.75-(e%5?.10+R()*.12:0));rod(B,q,w,.006,[.08,.08,.08],KD);q=w}}
      // balkon: tuğla/fayans korkuluk, saksılar, asılı kilim
      if(f===1&&I.lv>1&&L>4.5&&(balk++<1||R()<.4)){const w=Math.min(L*.5,3.6),u=R()<.5?w/2+.15:L-w/2-.15,y=g0+3,d=1.15,cl=[[.88,.62,.20],[.84,.80,.72],[.30,.56,.58],[.70,.30,.20]][Math.floor(fr(sd*.23)*4)],k=[9,0,90,0];const p=P(u,d/2,y-.16);B.box(...p,w,.16,d,tx,tz,[.80,.78,.72],[6,0,225,0]);B.box(...P(u,d-.05,y),w,.78,.09,tx,tz,cl,k);for(const s of[-1,1])B.box(...P(u+s*(w/2-.045),d/2,y),.09,.78,d,tx,tz,cl,k);rod(B,P(u-w/2,d-.05,y+.98),P(u+w/2,d-.05,y+.98),.02,[.8,.8,.78]);for(let e=0;e<=4;e++)rod(B,P(u-w/2+w*e/4,d-.05,y+.78),P(u-w/2+w*e/4,d-.05,y+.98),.012,[.8,.8,.78]);
        const m=Math.floor(w/.62);for(let e=0;e<m;e++)if(R()<.7){const o=P(u-w/2+.35+e*.62,d-.05,y+.79);saksi(B,...o,R)}
        if(R()<.75)kumas(B,P(u+(R()-.5)*(w-1.2),d+.03,y+.99),[tx,0,tz],1.0,1.05,KUM[Math.floor(R()*12)],KUM[Math.floor(R()*12)],R,{pat:1,nx:4,ny:6});else if(R()<.8){ip(B,P(u-w/2,d+.30,y+.95),P(u+w/2,d+.30,y+.95),.03,R)}}
      // duvar dibi: çamaşır ipi, tabure, halı
      if(f===1&&L>5){if(R()<.62){const u0=L*.08+R()*.4,u1=Math.min(L-.3,u0+3.2+R()*2.4),y=2.02;for(const u of[u0,u1])rod(B,P(u,.05,y+.12),P(u,.78,y),.014,[.55,.54,.50]);ip(B,P(u0,.74,y),P(u1,.74,y),.07,R)}
        const u=(kp+.5)*cw;if(kp>=0&&R()<.75){for(const s of R()<.5?[1.05,1.5]:[1.15]){const p=P(u+s,.45,0);tabure(B,p[0],p[2],tx,tz,R);MH.yer.push({x:p[0],z:p[2],a:Math.atan2(nx,nz),otur:1})}}if(R()<.45)for(let e=0;e<2+R()*3;e++){const p=P(L-.5-e*.38,.28,0);saksi(B,p[0],0,p[2],R)}
        if(R()<.35){const p=P(L*.5+1.8,.16,0),c=KUM[Math.floor(R()*12)];for(let e=0;e<2;e++)rod(B,[p[0]+tx*e*.24,.02,p[2]+tz*e*.24],[p[0]+tx*e*.24-nx*.10,2.1,p[2]+tz*e*.24-nz*.10],.09,e?KUM[Math.floor(R()*12)]:c,KD)}}
    }}
  for(const q of MH.ip)if(q.t===t){yield;const R=rnd(q.s);if(q.a)ip(B,q.a,q.b,.35,R,0);if(q.k)kilim(B,...q.k,R);if(q.bn)bayrak(B,q.bn[0],q.bn[1],R)}}
function bayrak(B,a,b,R){const N=18,P=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-.5*4*t*(1-t),a[2]+(b[2]-a[2])*t];for(let i=0;i<N;i++){const p=P(i/N),q=P((i+1)/N);rod(B,p,q,.005,[.2,.2,.2],KD);const c=KUM[[0,3,4,2,8,6][i%6]],m=[(p[0]+q[0])/2,(p[1]+q[1])/2-.30,(p[2]+q[2])/2];const u=[q[0]-p[0],0,q[2]-p[2]],l=Math.hypot(u[0],u[2]),n=[u[2]/l,0,-u[0]/l];B.quad(p,q,m,m,n,c,KD);B.quad(q,p,m,m,n.map(v=>-v),c,KD)}}
// ---- sokak arası ipler, yerdeki kilimler: yolun iki yanındaki duvarlara ışın at
function ipler(city){MH.ip=[];MH.yer=[];MH.yol=[];let s=11;const R=rnd(91),o={};
  for(const r of city.roads){if(r.rk>1)continue;for(let d=4+R()*3;d<r.len-3;d+=6.5+R()*5){let i=1;while(i<r.cum.length-1&&r.cum[i]<d)i++;const a=r.pts[i-1],b=r.pts[i],l=r.cum[i]-r.cum[i-1]||1,t=(d-r.cum[i-1])/l,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;if(!inMah(x,z))continue;const dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l,w=r.W[i-1]+(r.W[i]-r.W[i-1])*t,T=city.at(x,z);MH.yol.push([x,z,dx,dz,w]);
      const y=4.55+R()*.35,h=[];for(const q of[1,-1]){const m=city.solid.ray(x,y,z,-dz*q,0,dx*q,13,o);if(o.s&&o.s!=='floor')h.push([x-dz*q*(m-.03),y,z+dx*q*(m-.03)])}
      if(h.length===2&&R()<.62){if(R()<.8)MH.ip.push({t:T,s:s++,a:h[0],b:h[1]});else MH.ip.push({t:T,s:s++,bn:h})}
      if(R()<.62){const q=R()<.5?1:-1,k=w/2+.95,L=2.2+R()*1.2;MH.ip.push({t:T,s:s++,k:[x-dz*q*k,0,z+dx*q*k,dx,dz,L,1.25]})}
      if(R()<.16&&r.rk<1){const q=R()<.5?1:-1;MH.ip.push({t:T,s:s++,k:[x-dz*q*(w/2-1.0),-.095,z+dx*q*(w/2-1.0),dx,dz,3.0,1.5]})}}}}
