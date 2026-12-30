import * as T from 'three';
export const ST=2,S0=-200,LEN=20500;
let N,X,Z,H,C;export let RT=null;export let SMAX=0;
export const smooth=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
export const clamp=(x,a,b)=>x<a?a:x>b?b:x;
export const bump=(s,c,a,b)=>1-smooth(a,b,Math.abs(s-c));
let BR=[],BIGS=[],RD=[],BEEL=[],TW=[];
export const bridges=()=>BR,bigs=()=>BIGS,rounds=()=>RD,beels=()=>BEEL;
export function setRoute(r){RT=r;const n=r.h.length,q=10/ST;N=n*q;X=new Float32Array(N);Z=new Float32Array(N);H=new Float32Array(N);C=new Float32Array(N);
 const K=new Float32Array(n+1);K[0]=r.h0/1e4;for(let i=0;i<n;i++)K[i+1]=K[i]+r.h[i]/1e4;
 // Catmull-Rom between the 10 unit samples keeps bends silky
 for(let i=0;i<N;i++){const k=i/q|0,t=i/q-k,a=K[Math.max(0,k-1)],b=K[k],c=K[Math.min(n,k+1)],d=K[Math.min(n,k+2)];H[i]=.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t)}
 X[0]=Z[0]=0;for(let i=1;i<N;i++){const h=(H[i]+H[i-1])/2;X[i]=X[i-1]+Math.sin(h)*ST;Z[i]=Z[i-1]-Math.cos(h)*ST}for(let i=1;i<N-1;i++)C[i]=(H[i+1]-H[i-1])/(2*ST);
 SMAX=S0+(N-2)*ST;BR=r.lm.filter(l=>l[2]==='bridge').map(l=>l[0]);BIGS=r.lm.filter(l=>l[2]==='bigbridge').map(l=>({s:l[0],w:l[5]/2,side:l[1]==='R'?1:-1}));BEEL=r.lm.filter(l=>l[2]==='beel').map(l=>({s:l[0],w:l[4]/2}));RD=r.st.filter(s=>s[3]==='r').map(s=>s[0]);
 TW=r.st.filter(q=>'btT'.includes(q[3])).map(q=>[q[0],{b:150,t:225,T:165}[q[3]]])}
export const GY=-1.3,DECK=9;
export function elev(s){let e=0;for(const b of BR){const d=Math.abs(s-b);if(d<75)e+=2.6*(1-smooth(14,75,d))}for(const b of BIGS){const d=Math.abs(s-b.s);if(d<b.w+130)e+=DECK*(1-smooth(b.w-70,b.w+130,d))}return e}
export const inBig=s=>BIGS.find(b=>Math.abs(s-b.s)<b.w+20);
export const roundK=s=>{let k=0;for(const r of RD){const d=Math.abs(s-r);if(d<62)k=Math.max(k,1-smooth(10,62,d))}return k};
/* a divider runs through every town, and along the real dual carriageways */
export const townK=s=>{let k=0;for(const[c,w]of TW){const d=Math.abs(s-c);if(d<w+40)k=Math.max(k,1-smooth(w-8,w+38,d))}return k};
export const dualK=s=>{const a=RT.dual?smooth(RT.dual,RT.dual+60,s):RT.dualR?1-smooth(RT.dualR-60,RT.dualR,s):0;return Math.max(a,inBig(s)?0:townK(s))*(1-roundK(s))};
/* openings in the divider, so nobody is trapped on the wrong side */
export const gapAt=s=>((s%300)+300)%300<18;
export const half=s=>9.6+2*dualK(s)+10.4*roundK(s);
export const island=s=>{for(const r of RD)if(Math.abs(s-r)<9.5)return r;return null};
export const curv=s=>{const f=clamp((s-S0)/ST,0,N-2),i=f|0;return C[i]+(C[i+1]-C[i])*(f-i)};
export function at(s,d,o={}){const f=clamp((s-S0)/ST,0,N-1.001),i=f|0,t=f-i,h=H[i]+(H[i+1]-H[i])*t,tx=Math.sin(h),tz=-Math.cos(h);o.tx=tx;o.tz=tz;o.x=X[i]+(X[i+1]-X[i])*t-tz*d;o.z=Z[i]+(Z[i+1]-Z[i])*t+tx*d;o.y=elev(s);o.yaw=Math.atan2(-tx,-tz);return o}
export const realKm=s=>{const k=RT.kn;s=clamp(s,0,LEN);for(let i=1;i<k.length;i++)if(s<=k[i][0]){const a=k[i-1],b=k[i];return a[1]+(s-a[0])/Math.max(1,b[0]-a[0])*(b[1]-a[1])}return RT.km};
let seed=7;export const reseed=n=>{seed=(Math.abs(n*7919+13)%2147483646)+1;for(let i=0;i<4;i++)rnd()};
export const rnd=(a=1,b)=>{seed=(seed*16807)%2147483647;const r=seed/2147483647;return b===undefined?r*a:a+r*(b-a)};
export const pick=a=>a[Math.floor(rnd()*a.length)];

const prim=g=>{g=g.index?g.toNonIndexed():g;return{p:g.attributes.position.array,n:g.attributes.normal.array,u:g.attributes.uv&&g.attributes.uv.array}};
const flat=g=>{g=g.index?g.toNonIndexed():g;g.computeVertexNormals();return prim(g)};
const roof=()=>{const s=new T.BufferGeometry(),a=[-.5,0,.5,.5,0,.5,.5,1,0,-.5,0,.5,.5,1,0,-.5,1,0,.5,0,-.5,-.5,0,-.5,-.5,1,0,.5,0,-.5,-.5,1,0,.5,1,0,-.5,0,-.5,-.5,0,.5,-.5,1,0,.5,0,.5,.5,0,-.5,.5,1,0],u=[0,0,1,0,1,1,0,0,1,1,0,1,0,0,1,0,1,1,0,0,1,1,0,1,0,0,1,0,.5,1,0,0,1,0,.5,1];s.setAttribute('position',new T.BufferAttribute(new Float32Array(a),3));s.setAttribute('uv',new T.BufferAttribute(new Float32Array(u),2));return flat(s)};
export const G={box:prim(new T.BoxGeometry(1,1,1)),cyl:prim(new T.CylinderGeometry(.5,.5,1,12)),cyl24:prim(new T.CylinderGeometry(.5,.5,1,24)),cyl6:prim(new T.CylinderGeometry(.36,.5,1,6,1,true)),cone:prim(new T.ConeGeometry(.5,1,12)),pyr:flat(new T.ConeGeometry(.7071,1,4).rotateY(Math.PI/4)),
 ico:flat(new T.IcosahedronGeometry(.5,0)),sph:prim(new T.SphereGeometry(.5,9,7)),sph24:prim(new T.SphereGeometry(.5,24,16)),dome:prim(new T.SphereGeometry(.5,18,8,0,Math.PI*2,0,Math.PI/2)),onion:prim(new T.LatheGeometry([[.42,0],[.49,.12],[.5,.25],[.45,.42],[.33,.6],[.17,.78],[.06,.92],[0,1.05]].map(p=>new T.Vector2(...p)),18)),
 cap:prim(new T.CapsuleGeometry(.5,1,2,7)),tor:prim(new T.TorusGeometry(.5,.1,10,28)),roof:roof(),
 cool:prim(new T.LatheGeometry([[.5,0],[.42,.25],[.345,.5],[.31,.72],[.32,.86],[.345,1]].map(p=>new T.Vector2(...p)),26))};
const col=new T.Color(),tm=new T.Matrix4(),lm=new T.Matrix4(),v=new T.Vector3(),n=new T.Vector3(),nm=new T.Matrix3(),eu=new T.Euler(),q=new T.Quaternion(),pv=new T.Vector3(),sv=new T.Vector3(),qu=new T.Quaternion(),up=new T.Vector3(0,1,0),dv=new T.Vector3();
const cc={};const rgb=c=>cc[c]||(col.set(c),cc[c]=[col.r*255,col.g*255,col.b*255]);
/* 8x8 atlas of painted surface tiles; tile 0 is plain white */
export const TN=['plain','wall','brick','tin','shutter','win1','win2','door','grocery','pharm','cloth','eat','hard','phone','sweet','tea','paddy','mustard','plough','grass','water','busside','truckside','glass','bark','arch','tiles','busfront','busrear','kerb','sand','rust','jute','wetland','balcony','solar','gold','book','fruit','salon','bike','mess','cane','maize','veg','onion','seedling','golden','stubble','tobacco','potato','marigold','lily','pave','eid','mall','bank','petrol'];
const UV=TN.map((_,i)=>{const x=(i%8)/8,y=1-((i/8|0)+1)/8,e=3/2048;return[x+e,y+e,x+1/8-e,y+1/8-e]});const TI={};TN.forEach((t,i)=>TI[t]=UV[i]);const W0=[(TI.plain[0]+TI.plain[2])/2,(TI.plain[1]+TI.plain[3])/2];
export class B{constructor(){this.p=[];this.n=[];this.c=[];this.u=[];this.M=new T.Matrix4()}
 _(a,k,ao,t){const p=this.p,N=this.n,c=this.c,u=this.u,e=a.p,m=tm.elements;nm.getNormalMatrix(tm);const r=nm.elements;
  for(let i=0,j=0;i<e.length;i+=3,j+=2){const x=e[i],y=e[i+1],z=e[i+2];p.push(m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]);const nx=a.n[i],ny=a.n[i+1],nz=a.n[i+2];let X=r[0]*nx+r[3]*ny+r[6]*nz,Y=r[1]*nx+r[4]*ny+r[7]*nz,Z=r[2]*nx+r[5]*ny+r[8]*nz;const l=127/Math.sqrt(X*X+Y*Y+Z*Z||1);N.push(X*l,Y*l,Z*l);const f=ao&&y<0?ao:1;c.push(k[0]*f,k[1]*f,k[2]*f);if(t&&a.u)u.push(t[0]+(t[2]-t[0])*a.u[j],t[1]+(t[3]-t[1])*a.u[j+1]);else u.push(W0[0],W0[1])}return this}
 g(s,x,y,z,sx,sy,sz,c,rx=0,ry=0,rz=0,t){lm.compose(pv.set(x,y,z),q.setFromEuler(eu.set(rx,ry,rz)),sv.set(sx,sy,sz));tm.multiplyMatrices(this.M,lm);return this._(G[s],rgb(c),0,t&&TI[t])}
 b(x,y,z,w,h,d,c,t,ry=0){lm.compose(pv.set(x,y+h/2,z),q.setFromEuler(eu.set(0,ry,0)),sv.set(w,h,d));tm.multiplyMatrices(this.M,lm);return this._(G.box,rgb(c),h>1.8?.68:0,t&&TI[t])}
 bar(a,b,r,c,sh='cyl',t,r2){dv.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const L=dv.length();qu.setFromUnitVectors(up,dv.normalize());lm.compose(pv.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),qu,sv.set(r,sh==='cap'?(L+r)/2:L,r2||r));tm.multiplyMatrices(this.M,lm);return this._(G[sh],rgb(c),0,t&&TI[t])}
 R(t){return TI[t]}
 // upright panel facing +z
 pan(x,y,z,w,h,c,t,ry=0){return this.rect(x,y+h/2,z,w,h,c,TI[t||'plain'],ry)}
 rect(x,y,z,w,h,c,r,ry=0,rx=0){lm.compose(pv.set(x,y,z),q.setFromEuler(eu.set(rx,ry,0,'YXZ')),sv.set(w,h,1));tm.multiplyMatrices(this.M,lm);const k=rgb(c),m=tm.elements;nm.getNormalMatrix(tm);n.set(0,0,1).applyMatrix3(nm).normalize();for(const[a,b]of QC){this.p.push(m[0]*(a-.5)+m[4]*(b-.5)+m[12],m[1]*(a-.5)+m[5]*(b-.5)+m[13],m[2]*(a-.5)+m[6]*(b-.5)+m[14]);this.n.push(n.x*127,n.y*127,n.z*127);this.c.push(k[0],k[1],k[2]);this.u.push(r[0]+(r[2]-r[0])*a,r[1]+(r[3]-r[1])*b)}return this}
 // flat quad in world space, corners a-b-c-d, uv per corner; always faces up
 flat(P,c,uv){const k=rgb(c);const O=[0,1,2,0,2,3],a=P[0],b=P[1],d=P[2];const y=(b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2]);if(y<0)O.reverse();const e1=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],e2=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];let nx=e1[1]*e2[2]-e1[2]*e2[1],ny=e1[2]*e2[0]-e1[0]*e2[2],nz=e1[0]*e2[1]-e1[1]*e2[0];let l=127/Math.hypot(nx,ny,nz);if(ny<0)l=-l;for(const i of O){this.p.push(P[i][0],P[i][1],P[i][2]);this.n.push(nx*l,ny*l,nz*l);this.c.push(k[0],k[1],k[2]);if(uv)this.u.push(uv[i][0],uv[i][1]);else this.u.push(W0[0],W0[1])}return this}
 arr(){const p=new Float32Array(this.p),a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(let i=0;i<p.length;i+=3)for(let j=0;j<3;j++){const q=p[i+j];if(q<a[j])a[j]=q;if(q>b[j])b[j]=q}return{p,n:new Int8Array(this.n),c:new Uint8Array(this.c),u:new Float32Array(this.u),s:[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/2]}}
 geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(this.p),3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(this.n),3,true));g.setAttribute('color',new T.BufferAttribute(new Uint8Array(this.c),3,true));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(this.u),2));g.computeBoundingSphere();return g}}
const QC=[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]];
export const tileUV=t=>{const r=TI[t];return[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]]};
export const local=(s,d,rot=0,y)=>{const o=at(s,d);return new T.Matrix4().makeRotationY(o.yaw+rot).setPosition(o.x,y===undefined?o.y:y,o.z)};
export const facing=(s,d,y)=>{const o=at(s,d),k=d>0?1:-1;return new T.Matrix4().makeRotationY(Math.atan2(k*o.tz,-k*o.tx)).setPosition(o.x,y===undefined?o.y:y,o.z)};
