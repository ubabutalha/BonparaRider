import * as T from 'three';
import {H0} from './track.js';
export const ST=2,S0=-200,LEN=4000;
const N=H0.length;const X=new Float32Array(N),Z=new Float32Array(N),H=new Float32Array(N),C=new Float32Array(N);
for(let i=0;i<N;i++)H[i]=H0[i]/1e4;
for(let i=1;i<N;i++){const h=(H[i]+H[i-1])/2;X[i]=X[i-1]+Math.sin(h)*ST;Z[i]=Z[i-1]-Math.cos(h)*ST;}
for(let i=1;i<N-1;i++)C[i]=(H[i+1]-H[i-1])/(2*ST);
export const SMAX=S0+(N-2)*ST;
export const smooth=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
export const BRIDGES=[1560,2715];
export const ROUNDS=[330,3600,3930];
export const bump=(s,c,a,b)=>1-smooth(a,b,Math.abs(s-c));
export const elev=s=>BRIDGES.reduce((e,b)=>e+2.6*bump(s,b,14,75),0);
export const roundK=s=>Math.max(...ROUNDS.map(r=>bump(s,r,10,62)));
export const half=s=>7+13*roundK(s);
export const curv=s=>{const f=Math.max(0,Math.min(N-2,(s-S0)/ST)),i=f|0;return C[i]+(C[i+1]-C[i])*(f-i)};
export function at(s,d,o={}){const f=Math.max(0,Math.min(N-1.001,(s-S0)/ST)),i=f|0,t=f-i,h=H[i]+(H[i+1]-H[i])*t;
 const tx=Math.sin(h),tz=-Math.cos(h);o.tx=tx;o.tz=tz;o.x=X[i]+(X[i+1]-X[i])*t-tz*d;o.z=Z[i]+(Z[i+1]-Z[i])*t+tx*d;o.y=elev(s);o.yaw=Math.atan2(-tx,-tz);return o}
let seed=7;export const rnd=(a=1,b)=>{seed=(seed*16807)%2147483647;const r=seed/2147483647;return b===undefined?r*a:a+r*(b-a)};
export const pick=a=>a[Math.floor(rnd()*a.length)];

const prim=g=>{g=g.index?g.toNonIndexed():g;return{p:g.attributes.position.array,n:g.attributes.normal.array}};
const flat=g=>{g=g.index?g.toNonIndexed():g;g.computeVertexNormals();return prim(g)};
export const G={box:prim(new T.BoxGeometry(1,1,1)),cyl:prim(new T.CylinderGeometry(.5,.5,1,10)),cyl5:prim(new T.CylinderGeometry(.35,.5,1,5,1,true)),
 cone:flat(new T.ConeGeometry(.5,1,8)),pyr:flat(new T.ConeGeometry(.7071,1,4).rotateY(Math.PI/4)),ico:flat(new T.IcosahedronGeometry(.5,0)),sph:prim(new T.SphereGeometry(.5,12,8)),
 dome:prim(new T.SphereGeometry(.5,12,6,0,Math.PI*2,0,Math.PI/2)),tor:prim(new T.TorusGeometry(.5,.12,8,20)),
 roof:(()=>{const s=new T.BufferGeometry(),a=[-.5,0,.5,.5,0,.5,.5,1,0,-.5,0,.5,.5,1,0,-.5,1,0,.5,0,-.5,-.5,0,-.5,-.5,1,0,.5,0,-.5,-.5,1,0,.5,1,0,-.5,0,-.5,-.5,0,.5,-.5,1,0,.5,0,.5,.5,0,-.5,.5,1,0];s.setAttribute('position',new T.BufferAttribute(new Float32Array(a),3));return flat(s)})(),
 wedge:(()=>{const s=new T.Shape();s.moveTo(-.5,-.5);s.lineTo(.5,-.5);s.lineTo(-.5,.5);return flat(new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false}).translate(0,0,-.5))})()};
const col=new T.Color(),tm=new T.Matrix4(),lm=new T.Matrix4(),v=new T.Vector3(),n=new T.Vector3(),nm=new T.Matrix3(),eu=new T.Euler(),q=new T.Quaternion(),pv=new T.Vector3(),sv=new T.Vector3();
const cc={};const rgb=c=>cc[c]||(col.set(c),cc[c]=[col.r*255|0,col.g*255|0,col.b*255|0]);
// geometry builder; every shape is baked with vertex colours
export class B{constructor(){this.p=[];this.n=[];this.c=[];this.M=new T.Matrix4();this.uv=null}
 g(shape,x,y,z,sx,sy,sz,c,rx=0,ry=0,rz=0){const a=G[shape],k=rgb(c);lm.compose(pv.set(x,y,z),q.setFromEuler(eu.set(rx,ry,rz)),sv.set(sx,sy,sz));tm.multiplyMatrices(this.M,lm);nm.getNormalMatrix(tm);
  for(let i=0;i<a.p.length;i+=3){v.set(a.p[i],a.p[i+1],a.p[i+2]).applyMatrix4(tm);n.set(a.n[i],a.n[i+1],a.n[i+2]).applyMatrix3(nm).normalize();this.p.push(v.x,v.y,v.z);this.n.push(n.x,n.y,n.z);this.c.push(k[0],k[1],k[2])}return this}
 // box standing on y
 b(x,y,z,w,h,d,c,ry=0){return this.g('box',x,y+h/2,z,w,h,d,c,0,ry,0)}
 // bar between two points
 bar(a,b,r,c,sh='cyl'){const A=new T.Vector3(...a),D=new T.Vector3(...b).sub(A),L=D.length();const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),D.clone().normalize()));
  return this.g(sh,A.x+D.x/2,A.y+D.y/2,A.z+D.z/2,r,L,r,c,e.x,e.y,e.z)}
 quad(P,c,up){const k=rgb(c);const[a,b,d,e]=P;const A=new T.Vector3(...a),n=new T.Vector3(...b).sub(A).cross(new T.Vector3(...d).sub(A)).normalize();if(up&&n.y<0){return this.quad([a,e,d,b],c)}
  for(const w of[a,b,d,a,d,e]){v.set(...w).applyMatrix4(this.M);this.p.push(v.x,v.y,v.z);this.n.push(n.x,n.y,n.z);this.c.push(...k)}return this}
 sign(x,y,z,w,h,r,ry=0){this.uv=this.uv||[];lm.compose(pv.set(x,y,z),q.setFromEuler(eu.set(0,ry,0)),sv.set(w,h,1));tm.multiplyMatrices(this.M,lm);nm.getNormalMatrix(tm);n.set(0,0,1).applyMatrix3(nm).normalize();
  for(const[a,b]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){v.set(a-.5,b-.5,0).applyMatrix4(tm);this.p.push(v.x,v.y,v.z);this.n.push(n.x,n.y,n.z);this.uv.push(r[0]+(r[2]-r[0])*a,r[1]+(r[3]-r[1])*b)}}
 geo(){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(this.p),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(this.n),3));
  if(this.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(this.uv),2));else g.setAttribute('color',new T.BufferAttribute(new Uint8Array(this.c),3,true));g.computeBoundingSphere();return g}}
export const local=(s,d,rot=0)=>{const o=at(s,d);return new T.Matrix4().makeRotationY(o.yaw+rot).setPosition(o.x,o.y,o.z)};
// front (+z) turned to face the road
export const facing=(s,d,y)=>{const o=at(s,d),k=d>0?1:-1;const m=new T.Matrix4().makeRotationY(Math.atan2(k*o.tz,-k*o.tx)).setPosition(o.x,y===undefined?o.y:y,o.z);return m};

/* ---------- vehicles: forward is -z, sits on y=0 ---------- */
const wheel=(b,x,z,r,w=.3)=>{b.g('cyl',x,r,z,r*2,w,r*2,'#17181a',0,0,Math.PI/2);b.g('cyl',x,r,z,r*1.1,w+.03,r*1.1,'#9a9da0',0,0,Math.PI/2)};
export function bus(b,c='#c8322b',c2='#f4c430'){b.b(0,.55,0,2.5,1.1,10.5,c).b(0,1.65,0,2.42,1.05,10.4,'#1f2d38').b(0,2.7,0,2.5,.35,10.5,c).b(0,1.5,0,2.54,.18,10.54,c2).b(0,.95,0,2.54,.12,10.54,'#ffffff');
 for(let z=-4;z<=4;z+=1.6)b.b(0,1.6,z,2.52,1.15,.14,c);b.b(0,1.62,-5.24,2.2,1.15,.06,'#8fb4c6').b(0,1.62,5.24,2,.95,.06,'#3b5363').b(0,2.72,-5.28,2,.3,.05,c2);
 b.b(0,3.05,.8,1.9,.12,6.5,'#777').b(0,3.17,1.5,1.7,.45,3.5,'#8a6b45');for(const s of[-1,1]){b.b(s*.9,.75,-5.28,.4,.25,.06,'#fff6cf').b(s*.95,.75,5.28,.3,.4,.06,'#ff2b1c');b.b(s*1.42,1.8,-5.3,.2,.5,.1,'#222');wheel(b,s*1.1,-3.5,.5);wheel(b,s*1.1,3.2,.5)}return b}
export function truck(b,c='#e0a516'){b.b(0,.8,-3.1,2.3,1.7,1.7,c).b(0,2.5,-3.05,2.2,.5,1.5,'#b3261e').b(0,1.65,-3.98,2,.75,.06,'#29404e').b(0,.95,-4,1.7,.5,.08,'#333').b(0,.7,-4.02,2.4,.25,.2,'#b3261e').b(0,.75,.9,2.4,.25,6.2,'#4a3423');
 for(const s of[-1,1]){b.b(s*1.17,1,.9,.1,1.5,6.2,'#1f7a4c').b(s*1.23,1.5,.9,.04,.35,6,'#f3d13c');wheel(b,s*1,-3,.5);wheel(b,s*1,1.6,.5,.45);wheel(b,s*1,2.9,.5,.45);b.b(s*.8,1.1,-4.06,.32,.3,.05,'#fff6cf').b(s*1,.6,4.02,.3,.25,.05,'#ff2b1c')}
 b.b(0,1,3.98,2.4,1.5,.1,'#b3261e').b(0,1.5,4.04,1.6,.5,.03,'#f3d13c').b(0,1,-2.2,2.4,1.9,.1,'#1f7a4c').g('box',0,2.3,.9,2.2,1.1,5.8,'#c9a36a');return b}
export function cng(b,c='#1c7f46'){b.b(0,.35,.2,1.35,.75,2.1,c).b(0,1.1,.25,1.3,.55,1.7,'#22313a').b(0,1.62,.2,1.38,.14,2.1,c).b(0,.4,-1.05,.95,.7,.5,c).g('box',0,1.35,-.85,1.2,.75,.05,'#9fc3cf',-.3).b(0,.75,-1.32,.22,.22,.05,'#fff6cf');
 for(let x=-.6;x<=.6;x+=.3)b.b(x,1.05,1.27,.03,.6,.03,'#aab');wheel(b,0,-1.1,.27,.16);for(const s of[-1,1]){wheel(b,s*.62,.8,.27,.16);b.b(s*.5,.6,1.27,.18,.14,.05,'#ff2b1c')}return b}
export function van(b){for(const s of[-1,1]){wheel(b,s*.6,.7,.36,.06);b.b(s*.55,1.1,.65,.05,.6,.05,'#888')}wheel(b,0,-1.1,.36,.06);b.b(0,.62,.5,1.25,.09,1.9,'#8f6236').b(0,1.7,.6,1.3,.07,1.7,'#2f77b5').b(0,.5,-.6,.06,.45,.9,'#c22').b(0,.72,.5,1.1,.35,1.3,'#4f8f3a');person(b,0,.45,-.35,'#d8d3c5','#4b6e9c');return b}
export function car(b,c='#dfe3e6'){b.b(0,.35,0,1.75,.65,4.2,c).b(0,1,.2,1.6,.55,2.3,'#22303a').b(0,1.5,.2,1.5,.08,1.9,c);for(const s of[-1,1]){wheel(b,s*.8,-1.3,.33,.22);wheel(b,s*.8,1.35,.33,.22);b.b(s*.6,.65,-2.12,.35,.16,.05,'#fff6cf').b(s*.65,.7,2.12,.3,.18,.05,'#ff2b1c')}return b}
export function person(b,x,y,z,top='#c33',bot='#345'){b.b(x,y,z,.3,.8,.22,bot).b(x,y+.8,z,.42,.6,.25,top).b(x-.27,y+.75,z,.1,.6,.13,'#8a5a3a').b(x+.27,y+.75,z,.1,.6,.13,'#8a5a3a').g('sph',x,y+1.57,z,.25,.29,.25,'#8a5a3a').g('sph',x,y+1.63,z+.02,.28,.27,.28,'#15110f')}
export function wheelGeo(){const b=new B();b.M.makeRotationY(Math.PI/2);b.g('tor',0,0,0,.54,.54,.85,'#141516');b.g('tor',0,0,0,.42,.42,.35,'#c8ccd0');for(let i=0;i<5;i++){const a=i*Math.PI/5;b.g('box',0,0,0,.5,.035,.05,'#b9bdc2',0,0,a)}b.g('cyl',0,0,0,.12,.16,.12,'#555',Math.PI/2);b.g('cyl',0,0,.07,.27,.01,.27,'#8d9196',Math.PI/2);return b.geo()}
export function bikeGeo(c,c2='#17191c'){const b=new B();
 // engine and frame
 b.g('box',0,.5,.02,.3,.32,.5,'#3a3d42').g('cyl',0,.55,.12,.3,.36,.3,'#7d8288',0,0,Math.PI/2).bar([0,.8,-.5],[0,.72,.35],.1,'#8b9096').bar([-.11,.34,.68],[-.09,.5,.1],.07,'#8b9096').bar([.11,.34,.68],[.09,.5,.1],.07,'#8b9096');
 // fork
 for(const s of[-1,1])b.bar([s*.11,.33,-.72],[s*.12,.98,-.42],.055,'#d6a21f');
 // fairing, tank, tail
 b.g('box',0,.62,-.3,.38,.5,.55,c,-.25).g('box',0,.98,-.52,.36,.26,.38,c,-.35).g('box',0,.5,-.08,.4,.16,.75,c2,.08).g('sph',0,.95,-.08,.36,.3,.62,c).g('box',0,1.16,-.55,.26,.24,.03,'#3f6476',-.75).b(0,.72,.36,.24,.12,.45,'#15161a').g('box',0,.9,.62,.2,.12,.5,c,.3).g('box',0,1.02,-.7,.28,.09,.05,'#fff8d8',-.2).g('box',0,.95,.88,.17,.07,.05,'#ff2015');
 b.g('box',.205,.72,-.28,.02,.09,.5,'#fff',-.3).g('box',-.205,.72,-.28,.02,.09,.5,'#fff',-.3);b.g('cyl',.2,.5,.55,.13,.55,.13,'#b9bdc2',1.35).g('sph',0,.62,-.74,.13,.1,.5,c2);
 b.bar([-.36,1.06,-.36],[.36,1.06,-.36],.04,'#222');b.g('box',0,.66,.93,.16,.12,.02,'#f2f2f2',.2);
 return b}
export function riderGeo(c,h){const b=new B(),P='#1f2329';b.bar([0,.93,.36],[0,1.38,-.06],.36,c,'sph').g('box',0,1.18,.13,.36,.5,.22,c,-.72).g('sph',0,.92,.38,.38,.28,.34,P);
 for(const s of[-1,1]){b.bar([s*.13,.93,.34],[s*.23,.72,-.1],.17,P);b.bar([s*.23,.73,-.1],[s*.19,.4,.28],.13,P);b.g('box',s*.19,.36,.2,.1,.1,.28,'#111');b.bar([s*.2,1.36,-.04],[s*.3,1.14,-.22],.12,c);b.bar([s*.3,1.14,-.22],[s*.3,1.08,-.37],.1,c);b.g('sph',s*.3,1.08,-.38,.1,.1,.13,'#111')}
 b.g('sph',0,1.56,-.14,.3,.33,.36,h).g('box',0,1.57,-.28,.23,.12,.09,'#10151b',-.1).g('box',0,1.72,-.1,.05,.03,.28,'#fff');return b.geo()}
