import * as T from 'three';
import {B,at,half,curv,elev,bump,roundK,smooth,ROUNDS,LEN,bus,truck,cng,car,bikeGeo,riderGeo,wheelGeo} from './core.js';
import {buildWorld,STOPS} from './world.js';
const $=i=>document.getElementById(i),bn=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),A=window.Android;
const KM=3.6,PMAX=250/KM;
const DEF={me:'তালহা',names:['রাকিব','সাকিব','নাঈম','রনি','ইমন','হাসান','শুভ'],n:5,diff:1,ctl:'tilt',sens:1,time:'day',snd:1,cam:0,best:0};
let cfg={...DEF};try{cfg={...DEF,...JSON.parse(localStorage.getItem('b2n')||'{}')}}catch(e){}
const save=()=>{try{localStorage.setItem('b2n',JSON.stringify(cfg))}catch(e){}};
/* ---------- scene ---------- */
const R=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.15;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(65,2,.15,2600);
const hemi=new T.HemisphereLight('#dcefff','#7c8a55',2.1),sun=new T.DirectionalLight('#fff1d2',2.6);scene.add(hemi,sun);sun.position.set(-.5,1,.45);
const skyM=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new T.Color()},b:{value:new T.Color()},s:{value:new T.Vector3()},sc:{value:new T.Color()}},
 vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 p;uniform vec3 a,b,s,sc;float h(vec2 q){return fract(sin(dot(q,vec2(12.98,78.23)))*43758.5);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){vec3 d=normalize(p);float y=max(d.y,0.);vec3 c=mix(b,a,pow(y,.55));float g=max(dot(d,s),0.);c+=sc*(pow(g,300.)*1.5+pow(g,8.)*.22);vec2 q=d.xz/(d.y+.18)*2.2;float k=n(q)*.55+n(q*2.1)*.3+n(q*4.3)*.15;c=mix(c,mix(vec3(1.),sc,.25),smoothstep(.52,.8,k)*smoothstep(.02,.22,d.y)*.8);gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`});
const sky=new T.Mesh(new T.SphereGeometry(1500,24,14),skyM);sky.frustumCulled=false;sky.renderOrder=-1;scene.add(sky);
const far=new T.Mesh(new T.CircleGeometry(1400,32).rotateX(-Math.PI/2),new T.MeshLambertMaterial({color:'#7da34a'}));scene.add(far);
scene.fog=new T.Fog('#cfe3ea',110,560);
function setTime(){const d=cfg.time==='day';const f=d?'#cfe3ea':'#f2b683';scene.fog.color.set(f);skyM.uniforms.a.value.set(d?'#3f8fd0':'#5a6ea8');skyM.uniforms.b.value.set(f);skyM.uniforms.sc.value.set(d?'#fff2cf':'#ffb35c');
 sun.position.set(...(d?[-.5,1,.45]:[-.85,.32,-.55]));sun.color.set(d?'#fff1d2':'#ffb06a');sun.intensity=d?2.6:3;hemi.intensity=d?2.1:1.5;hemi.color.set(d?'#dcefff':'#ffd9c2');skyM.uniforms.s.value.copy(sun.position).normalize()}
let mat,shMat;
/* ---------- riders ---------- */
const BC=[['#d8232a','#d8232a'],['#1c6fd1','#1c6fd1'],['#1c9a4b','#1c9a4b'],['#f0b414','#f0b414'],['#7a35b8','#7a35b8'],['#ee6a1c','#ee6a1c'],['#14a5a5','#14a5a5'],['#e9e9e9','#30343a']];
let wg;function mkBike(i){const g=new T.Group(),t=new T.Group(),[c,h]=BC[i];const body=new T.Mesh(bikeGeo(c).geo(),mat),rider=new T.Mesh(riderGeo(i===7?'#30343a':c,i?h:'#f4f4f4'),mat);t.add(body,rider);
 const w=[[-.74],[.68]].map(([z])=>{const m=new T.Mesh(wg,mat);m.position.set(0,.33,z);t.add(m);return m});g.add(t);const sh=new T.Mesh(new T.PlaneGeometry(1.5,2.8).rotateX(-Math.PI/2),shMat);sh.position.y=.04;g.add(sh);scene.add(g);return{g,t,w,rider,body}}
function tag(txt,c){const k=document.createElement('canvas');k.width=256;k.height=64;const x=k.getContext('2d');x.font='700 34px HS';const w=Math.min(240,x.measureText(txt).width+34);x.fillStyle='rgba(12,20,16,.72)';x.beginPath();x.roundRect?x.roundRect(128-w/2,8,w,48,12):x.rect(128-w/2,8,w,48);x.fill();x.fillStyle=c;x.fillRect(128-w/2+12,50,w-24,4);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,128,31,226);const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(k),transparent:true,depthWrite:false,fog:false}));s.scale.set(2.4,.6,1);s.position.y=2.45;return s}
let P,AI=[],TR=[],bikes=[];
/* ---------- traffic ---------- */
const TT=[[bus,2.5,10.5,['#1f6fb2','#fff']],[bus,2.5,10.5,['#c8322b','#f4c430']],[bus,2.5,10.5,['#2a8a4a','#fff']],[truck,2.4,8,['#e0a516']],[truck,2.4,8,['#2c6fb0']],[cng,1.4,2.7,[]],[cng,1.4,2.7,[]],[cng,1.4,2.7,['#2160a8']],[car,1.8,4.2,['#dfe3e6']],[car,1.8,4.2,['#8a1c1c']],[cng,1.4,2.7,[]],[truck,2.4,8,['#b3421f']]];
function mkTraffic(){TT.forEach((t,i)=>{const b=new B();t[0](b,...t[3]);const m=new T.Mesh(b.geo(),mat),g=new T.Group();g.add(m);const s=new T.Mesh(new T.PlaneGeometry(t[1]*1.9,t[2]*1.35).rotateX(-Math.PI/2),shMat);s.position.y=.03;g.add(s);scene.add(g);TR.push({g,w:t[1],l:t[2],big:t[1]>2,s:0,d:0,v:0,dir:1})})}
function place(t,s){t.dir=Math.random()<.5?1:-1;t.v=(t.big?12:10)+Math.random()*6;for(let k=0;k<12;k++){if(!TR.some(o=>o!==t&&o.dir===t.dir&&Math.abs(o.s-s)<34))break;s+=36}t.s=s;t.on=s<LEN+200}
const lane=(s,dir)=>-dir*(3.55+8*roundK(s));
/* ---------- state ---------- */
let st='menu',tm=0,cd=0,shake=0,steer=0,finish=[],timeScale=1,msgT=0,nextStop=0,frame=0;
const inp={gas:0,brk:0,key:0,sw:0};
function reset(){const n=cfg.n;tm=0;steer=0;finish=[];nextStop=1;const total=n+1,slot=i=>({s:-5-(i/3|0)*7,d:[-3.4,0,3.4][i%3]});const mine=Math.min(total-1,total>4?4:2);
 let j=0;bikes.forEach((b,i)=>{b.g.visible=i<=n;if(b.tag){b.g.remove(b.tag);b.tag=null}});
 P={i:0,me:1,name:cfg.me||'আমি',...slot(mine),v:0,lat:0,fall:0,inv:0,b:bikes[0]};AI=[];
 for(let i=0;i<total;i++)if(i!==mine){j++;const b=bikes[j];b.tag=tag(cfg.names[j-1]||'বন্ধু '+bn(j),BC[j][0]);b.g.add(b.tag);
  AI.push({i:j,name:cfg.names[j-1]||'বন্ধু '+bn(j),...slot(i),v:0,lat:0,fall:0,inv:0,b,top:(220+10*((j*37%7)/6))/KM,acc:[.72,.86,1][cfg.diff]*(.93+.07*((j*13%5)/4)),want:slot(i).d,react:.12+.05*j,ph:j*2.1})}
 TR.forEach((t,i)=>place(t,170+i*46))}
/* ---------- simulation ---------- */
const isl=s=>ROUNDS.find(r=>Math.abs(s-r)<9.5);
function aiStep(a,dt){if(a.done){a.v+=(24-a.v)*dt;a.s+=a.v*dt;a.d+=((-4)-a.d)*dt;return}
 if(a.fall>0){a.fall-=dt;a.v*=1-2.2*dt;a.s+=a.v*dt;if(a.fall<=0){a.inv=2;a.v=12}return}a.inv-=dt;
 const gap=a.s-P.s,rub=[.86,.94,1][cfg.diff];let top=a.top*(gap>50?1-(1-rub)*smooth(50,220,gap):1);top*=.985+.015*Math.sin(tm*.6+a.ph);
 a.th=(a.th||0)-dt;const look=16+a.v*1.5;
 if(a.th<=0){a.th=.18;const h=half(a.s+clamp(a.v*.45,5,28))-1.2;let best=1e9,w=a.want;for(let d=-h;d<=h+.01;d+=h>9?2.2:1.45){let c=Math.abs(d-a.d)*.55+Math.abs(d)*.06+(d>1?.5:0);
   for(const t of TR){if(!t.on)continue;const ds=t.s-a.s,rel=a.v-t.v*t.dir;if(ds<-t.l/2-2||rel<1)continue;const tt=ds/rel;if(tt<2.1&&Math.abs(t.d-d)<t.w/2+1.15)c+=60/(tt+.25)}
   for(const r of ROUNDS){const ds=r-a.s;if(ds>-10&&ds<130){if(Math.abs(d)<8.8)c+=(8.8-Math.abs(d))*(ds<60?5:2)}}
   for(const o of[...AI,P]){if(o===a)continue;const ds=o.s-a.s;if(ds>-2.5&&ds<12&&Math.abs(o.d-d)<1.3)c+=5}
   if(c<best){best=c;w=d}}a.want=w;a.risk=best}
 const x=a.v/a.top;if(a.v<top)a.v=Math.min(top,a.v+(16*(1-Math.pow(Math.min(1,x),1.5))+1.6)*a.acc*dt);else a.v-=Math.min(9*dt,a.v-top);if(a.risk>45)a.v=Math.max(14,a.v-22*dt);
 const want=clamp((a.want-a.d)*2.6,-1,1)*(3+Math.min(a.v,45)*.26);a.lat+=(want-a.lat)*Math.min(1,6*dt);a.d+=a.lat*dt;a.s+=a.v*dt;a.d=clamp(a.d,-half(a.s)-1,half(a.s)+1);
 if(isl(a.s)&&Math.abs(a.d)<7.3)a.d=(a.d<0?-1:1)*7.3;
 if(a.inv<=0)for(const t of TR)if(t.on&&Math.abs(t.s-a.s)<t.l/2+.9&&Math.abs(t.d-a.d)<t.w/2+.35){a.fall=1.5;a.v*=.4;break}}
function bot(){const v=P.v,h=half(P.s+v*.4)-1;let best=1e9,w=0;for(let d=-h;d<=h;d+=1.2){let c=Math.abs(d-P.d)*.5+(d>0?.6:0);for(const t of TR){const ds=t.s-P.s,rel=v-t.v*t.dir;if(ds<-6||rel<1)continue;const q=ds/rel;if(q<2&&Math.abs(t.d-d)<t.w/2+1.1)c+=60/(q+.2)}for(const r of ROUNDS)if(r-P.s>-10&&r-P.s<130&&Math.abs(d)<8.8)c+=(8.8-Math.abs(d))*5;if(c<best){best=c;w=d}}inp.gas=1;inp.brk=best>75?1:0;return clamp((w-P.d)*.35+curv(P.s+5)*v*v*.5/18,-1,1)}
function meStep(dt){let want=0;if(window.__auto)want=bot();else if(inp.key)want=inp.key;else if(cfg.ctl==='tilt'&&A&&A.tilt){const g=A.tilt();want=clamp((Math.abs(g)<1.2?0:g-Math.sign(g)*1.2)/(22/cfg.sens),-1,1)}else want=clamp(inp.sw*cfg.sens,-1,1);
 if(P.fall>0){P.fall-=dt;P.v*=1-2.4*dt;P.s+=P.v*dt;if(P.fall<=0){P.inv=2.4;P.v=14;P.lat=0;P.d=clamp(P.d,-half(P.s)+1.5,half(P.s)-1.5);if(isl(P.s)&&Math.abs(P.d)<8)P.d=-9}return}
 P.inv-=dt;steer+=(want-steer)*Math.min(1,9*dt);const x=P.v/PMAX,off=Math.abs(P.d)>half(P.s)+.3;
 if(P.done){P.v+=(16-P.v)*1.2*dt}else if(inp.brk)P.v-=34*dt;else if(inp.gas)P.v+=(16.5*(1-Math.pow(Math.min(1,x),1.5))+1.7)*dt;else P.v-=(3+P.v*.09)*dt;
 if(off&&P.v>24)P.v-=30*dt;P.v=clamp(P.v,0,PMAX);
 const lat=steer*(3+Math.min(P.v,48)*.36)*Math.min(1,P.v/8);P.lat+=(lat-P.lat)*Math.min(1,7*dt);P.d+=(P.lat-curv(P.s)*P.v*P.v*.5)*dt;P.s+=P.v*dt;
 const lim=half(P.s)+2.4;if(Math.abs(P.d)>lim){P.d=Math.sign(P.d)*lim;P.lat=0;if(P.v>20)P.v-=14*dt;shake=Math.max(shake,.12)}if(off&&P.v>8)shake=Math.max(shake,.1);
 if(isl(P.s)&&Math.abs(P.d)<7.4){if(P.inv<=0&&P.v>20)crash();P.d=(P.d<0?-1:1)*7.5}
 if(P.inv<=0)for(const t of TR)if(t.on&&Math.abs(t.s-P.s)<t.l/2+.95&&Math.abs(t.d-P.d)<t.w/2+.36){const rel=P.v-t.v*t.dir,side=Math.abs(t.d-P.d)>t.w/2+.05;if(side&&t.dir>0||rel<9){P.d+=Math.sign(P.d-t.d)*.35;P.v=Math.min(P.v,Math.max(t.v*t.dir,P.v-14));shake=.35;thud(.3)}else crash();break}
 for(const a of AI){const ds=a.s-P.s,dd=a.d-P.d;if(Math.abs(ds)<1.9&&Math.abs(dd)<.85&&!a.fall){const k=dd<0?-1:1;a.d+=k*.12;P.d-=k*.08;a.lat+=k*1.5;P.lat-=k*1.2;if(P.v>30)shake=Math.max(shake,.12)}}}
function crash(){P.fall=1.5;P.v*=.45;shake=.9;thud(1);if(A&&A.vibrate)A.vibrate(220);toast('পড়ে গেছো! উঠে পড়ো')}
function sim(dt){tm+=dt;meStep(dt);for(const a of AI)aiStep(a,dt);
 for(const t of TR){t.s+=t.v*t.dir*dt;t.d=lane(t.s,t.dir);if(t.on)for(const o of TR)if(o!==t&&o.dir===t.dir){const g=(o.s-t.s)*t.dir;if(g>0&&g<(o.l+t.l)/2+4)t.v=Math.min(t.v,o.v)}
  if(t.s<P.s-45||t.s>P.s+640)place(t,P.s+330+Math.random()*230)}
 for(const r of[P,...AI])if(!r.done&&r.s>=LEN){r.done=tm;finish.push(r);if(r.me)end()}
 while(nextStop<STOPS.length&&P.s>STOPS[nextStop].s-25){toast(STOPS[nextStop].n);nextStop++}}
const order=()=>[...finish,...[P,...AI].filter(r=>!r.done).sort((a,b)=>b.s-a.s)];
/* ---------- pose ---------- */
const o1={},o2={};
function pose(r,dt){const b=r.b,o=at(r.s,r.d,o1),e=(elev(r.s+1)-elev(r.s-1))/2,g=b.g;g.position.set(o.x,o.y,o.z);const yaw=Math.atan2(r.lat,Math.max(r.v,14));g.rotation.set(0,o.yaw-yaw,0);const lean=clamp(r.lat*.034+curv(r.s)*r.v*r.v*.045,-.75,.75);
 r.ln=(r.ln||0)+(lean-(r.ln||0))*Math.min(1,8*dt);let z=-r.ln,y=0;if(r.fall>0){const k=smooth(0,.25,1.5-r.fall)*smooth(0,.3,r.fall);z=-1.35*k;y=.12*k;g.rotation.y+=k*1.1}b.t.rotation.set(Math.atan(e),0,z,'YXZ');b.t.position.y=y;for(const w of b.w)w.rotation.x-=r.v*dt/.33;
 b.t.visible=!(r.inv>0&&r.fall<=0&&(tm*9|0)%2)}
let cy=null,sp=0;const cp=new T.Vector3();
function camera(dt){const r=P,k=r.v/PMAX,mode=cfg.cam;if(st==='menu'){const a=performance.now()/9000,o=at(P.s,P.d,o2);cam.position.set(o.x+Math.sin(a)*7.5,o.y+2+Math.sin(a*.7)*.6,o.z+Math.cos(a)*7.5);cam.up.set(0,1,0);cam.fov=48;cam.setViewOffset(innerWidth,innerHeight,-innerWidth*.22,0,innerWidth,innerHeight);cam.updateProjectionMatrix();cam.lookAt(o.x,o.y+1.1,o.z);return}
 if(cam.view)cam.clearViewOffset();const D=[5.4,8.2,-.32][mode],Hh=[2.25,3.5,1.42][mode];sp+=(k-sp)*Math.min(1,4*dt);const a=at(r.s-D-(mode<2?sp*1.1:0),r.d-(mode<2?r.lat*.05:0),o1);const ty=Math.max(a.y,elev(r.s))+Hh;cp.set(a.x,ty,a.z);
 cam.position.copy(cp);if(shake>0){cam.position.x+=(Math.random()-.5)*shake*.35;cam.position.y+=(Math.random()-.5)*shake*.35;shake=Math.max(0,shake-dt*1.6)}else if(k>.85)cam.position.y+=(Math.random()-.5)*.018;
 const f=at(r.s+16,r.d*.92,o2);const roll=(r.ln||0)*(mode===2?.55:.2);cam.up.set(0,1,0);cam.lookAt(f.x,f.y+(mode===2?1.1:1),f.z);cam.rotateZ(-roll);cam.fov=[60,58,72][mode]+sp*sp*20;cam.updateProjectionMatrix();r.b.rider.visible=mode!==2}
/* ---------- sound ---------- */
let ac,eng,eng2,eg,wg2,wf,master;
function audio(){if(ac){ac.resume();return}try{ac=new(window.AudioContext||webkitAudioContext)()}catch(e){return}master=ac.createGain();master.gain.value=cfg.snd?.55:0;master.connect(ac.destination);const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;eg=ac.createGain();eg.gain.value=0;eng=ac.createOscillator();eng.type='sawtooth';eng2=ac.createOscillator();eng2.type='square';const g2=ac.createGain();g2.gain.value=.35;eng.connect(lp);eng2.connect(g2);g2.connect(lp);lp.connect(eg);eg.connect(master);eng.start();eng2.start();eng.lp=lp;
 const nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const ns=ac.createBufferSource();ns.buffer=nb;ns.loop=true;wf=ac.createBiquadFilter();wf.type='bandpass';wf.frequency.value=600;wg2=ac.createGain();wg2.gain.value=0;ns.connect(wf);wf.connect(wg2);wg2.connect(master);ns.start();ac.nb=nb}
const beep=(f,d,v=.25,t='square')=>{if(!ac)return;const o=ac.createOscillator(),g=ac.createGain();o.type=t;o.frequency.value=f;g.gain.setValueAtTime(v,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g);g.connect(master);o.start();o.stop(ac.currentTime+d)};
const thud=v=>{if(!ac)return;const s=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter();s.buffer=ac.nb;f.type='lowpass';f.frequency.value=700;g.gain.setValueAtTime(v,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.5);s.connect(f);f.connect(g);g.connect(master);s.start();s.stop(ac.currentTime+.5)};
const GE=[0,55,95,135,175,212,255];const gear=k=>{let g=1;while(g<6&&k>GE[g])g++;return g};
function engine(){if(!ac)return;const on=st==='race'||st==='count'||st==='done',k=P.v*KM,g=gear(k),r=(k-GE[g-1])/(GE[g]-GE[g-1]),t=ac.currentTime;const rpm=st==='count'?(inp.gas?.7:.15):.28+.72*r;eng.frequency.setTargetAtTime(48+rpm*135,t,.05);eng2.frequency.setTargetAtTime((48+rpm*135)*.502,t,.05);eng.lp.frequency.setTargetAtTime(500+rpm*1500+(inp.gas?600:0),t,.08);eg.gain.setTargetAtTime(on?(inp.gas?.17:.1):0,t,.08);wg2.gain.setTargetAtTime(on?Math.pow(P.v/PMAX,2)*.35:0,t,.1);wf.frequency.setTargetAtTime(500+P.v*14,t,.1)}
/* ---------- HUD ---------- */
const dial=$('dial'),dx=dial.getContext('2d'),mm=$('map'),mx=mm.getContext('2d');dial.width=dial.height=400;mm.width=300;mm.height=300;
let mp,mbase,dbase;function mapBase(){let a=1e9,b=-1e9,c=1e9,d=-1e9;const pts=[];for(let s=0;s<=LEN;s+=20){const o=at(s,0);pts.push([o.x,o.z]);a=Math.min(a,o.x);b=Math.max(b,o.x);c=Math.min(c,o.z);d=Math.max(d,o.z)}const k=250/Math.max(b-a,d-c);mp=(s,q=0)=>{const o=at(clamp(s,0,LEN),q,o2);return[150+(o.x-(a+b)/2)*k,150+(o.z-(c+d)/2)*k]};
 mbase=document.createElement('canvas');mbase.width=mbase.height=300;const x=mbase.getContext('2d');x.lineCap=x.lineJoin='round';for(const[w,q]of[[13,'rgba(8,16,12,.65)'],[6,'#f4f4ee']]){x.lineWidth=w;x.strokeStyle=q;x.beginPath();for(let s=0;s<=LEN;s+=20)x.lineTo(...mp(s));x.stroke()}for(const p of STOPS){const[X,Y]=mp(p.s);x.fillStyle='#0a6a3c';x.strokeStyle='#fff';x.lineWidth=2.5;x.beginPath();x.arc(X,Y,6.5,0,7);x.fill();x.stroke()}}
const ang=k=>(.75+1.5*k/260)*Math.PI;
function dialBase(){dbase=document.createElement('canvas');dbase.width=dbase.height=400;const x=dbase.getContext('2d');x.fillStyle='rgba(9,16,13,.7)';x.beginPath();x.arc(200,200,192,0,7);x.fill();x.lineWidth=12;x.strokeStyle='#3b4a42';x.beginPath();x.arc(200,200,176,ang(0),ang(260));x.stroke();x.strokeStyle='#e5322d';x.beginPath();x.arc(200,200,176,ang(220),ang(260));x.stroke();
 for(let k=0;k<=260;k+=10){const a=ang(k),m=k%20===0;x.strokeStyle='#fff';x.lineWidth=m?5:2.5;x.beginPath();x.moveTo(200+Math.cos(a)*166,200+Math.sin(a)*166);x.lineTo(200+Math.cos(a)*(m?146:154),200+Math.sin(a)*(m?146:154));x.stroke();if(k%40===0){x.fillStyle='#fff';x.font='700 26px HS';x.textAlign='center';x.textBaseline='middle';x.fillText(bn(k),200+Math.cos(a)*120,200+Math.sin(a)*120)}}}
const fmt=t=>{const m=t/60|0,s=t%60;return bn(m+':'+(s<10?'0':'')+s.toFixed(1))};
function hud(){const k=P.v*KM,x=dx;x.clearRect(0,0,400,400);x.drawImage(dbase,0,0);const a=ang(k);x.lineWidth=12;x.strokeStyle=k>220?'#ff5a3c':'#43d67d';x.beginPath();x.arc(200,200,176,ang(0),Math.max(a,ang(0)+.001));x.stroke();x.strokeStyle='#ff4632';x.lineWidth=8;x.lineCap='round';x.beginPath();x.moveTo(200+Math.cos(a)*62,200+Math.sin(a)*62);x.lineTo(200+Math.cos(a)*142,200+Math.sin(a)*142);x.stroke();x.lineCap='butt';x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='700 92px HS';x.fillText(bn(Math.round(k)),200,212);x.font='500 26px HS';x.fillStyle='#b9c8bf';x.fillText('কিমি/ঘণ্টা',200,270);x.fillStyle='#ffd34d';x.font='700 30px HS';x.fillText('গিয়ার '+bn(P.v<1?1:gear(k)),200,325);
 if(frame%3)return;const pos=order().indexOf(P)+1;$('pos').textContent=bn(pos);$('tot').textContent='/'+bn(AI.length+1);$('time').textContent=fmt(P.done||tm);const n=STOPS.find(q=>q.s>P.s)||{s:LEN,n:'সমাপ্তি'};$('nxt').textContent=n.n;$('nd').textContent=bn(Math.max(0,Math.round((n.s-P.s)/2/10)*10))+' মি';$('bar').style.width=clamp(P.s/LEN*100,0,100)+'%';$('left').textContent=bn((clamp(P.s,0,LEN)/2000).toFixed(2))+' / '+bn('2.00')+' কিমি';
 mx.clearRect(0,0,300,300);mx.drawImage(mbase,0,0);for(const r of[...AI,P]){const[X,Y]=mp(r.s);mx.fillStyle=r.me?'#ff3b2f':BC[r.i][0];mx.strokeStyle=r.me?'#fff':'#111';mx.lineWidth=r.me?4:2;mx.beginPath();mx.arc(X,Y,r.me?11:7,0,7);mx.fill();mx.stroke()}}
function toast(t){const e=$('toast');e.textContent=t;e.classList.remove('go');void e.offsetWidth;e.classList.add('go')}
/* ---------- flow ---------- */
const show=id=>{for(const e of['menu','settings','pause','result'])$(e).hidden=e!==id;$('hud').hidden=!(st==='race'||st==='count'||st==='done'||st==='pause')};
function start(){audio();if(A&&A.calibrate)A.calibrate();reset();st='count';cd=3.6;$('cd').textContent='';show('');$('swipe').hidden=cfg.ctl==='tilt'&&!!A;P.b.rider.visible=true}
function menu(){st='menu';reset();P.s=6;P.d=0;show('menu');$('best').textContent=cfg.best?'সেরা সময় '+fmt(cfg.best):''}
function end(){st='done';const pos=finish.indexOf(P)+1;const rec=!cfg.best||P.done<cfg.best;if(rec){cfg.best=P.done;save()}toast(pos===1?'তুমি প্রথম!':'রেস শেষ!');beep(880,.5,.2);setTimeout(()=>{if(st!=='done')return;const od=order();$('rt').textContent=pos===1?'তুমি জিতেছো!':bn(pos)+' নম্বর হয়েছো';$('rs').textContent=(rec?'নতুন সেরা সময় ':'তোমার সময় ')+fmt(P.done);$('rl').innerHTML='';od.forEach((r,i)=>{const e=document.createElement('li');if(r.me)e.className='me';const a=document.createElement('b'),n=document.createElement('span'),t=document.createElement('em');a.textContent=bn(i+1);n.textContent=r.name;t.textContent=r.done?fmt(r.done):fmt(tm+(LEN-r.s)/Math.max(45,r.v));e.append(a,n,t);$('rl').append(e)});show('result');$('hud').hidden=true},2200)}
function pause(){if(st==='race'||st==='count'){pst=st;st='pause';show('pause');if(ac)ac.suspend()}}let pst;
function resume(){st=pst;show('');audio();if(A&&A.calibrate&&0)A.calibrate()}
window.onBack=()=>{if(st==='race'||st==='count')pause();else if(st==='pause')resume();else if(!$('settings').hidden){closeSet()}else if(st==='done')menu();else return 'exit';return 'ok'};window.onHide=()=>{pause();if(ac)ac.suspend()};window.onShow=()=>{if(ac&&st!=='pause')ac.resume()};document.addEventListener('visibilitychange',()=>document.hidden?window.onHide():window.onShow());
/* ---------- settings ---------- */
function seg(id,key,cb){const e=$(id);const u=()=>[...e.children].forEach(b=>b.setAttribute('aria-pressed',String(cfg[key])===b.dataset.v));[...e.children].forEach(b=>b.onclick=()=>{cfg[key]=isNaN(b.dataset.v)?b.dataset.v:+b.dataset.v;u();save();cb&&cb()});u()}
function names(){const e=$('names');e.innerHTML='';for(let i=0;i<cfg.n;i++){const l=document.createElement('label'),d=document.createElement('i'),n=document.createElement('input');d.style.background=BC[i+1][0];n.value=cfg.names[i]||'';n.maxLength=12;n.setAttribute('aria-label','বন্ধু '+bn(i+1));n.oninput=()=>{cfg.names[i]=n.value.trim()||DEF.names[i];save()};l.append(d,n);e.append(l)}}
function closeSet(){reset();P.s=6;P.d=0;show('menu')}
function bind(){seg('sn','n',names);seg('sd','diff');seg('sc','ctl');seg('ss','sens');seg('st','time',setTime);seg('sv','snd',()=>{if(master)master.gain.value=cfg.snd?.55:0});names();$('me').value=cfg.me;$('me').oninput=e=>{cfg.me=e.target.value.trim()||DEF.me;save()};
 $('go').onclick=start;$('set').onclick=()=>show('settings');$('sx').onclick=closeSet;$('pz').onclick=pause;$('rz').onclick=resume;$('re').onclick=start;$('mn').onclick=menu;$('ag').onclick=start;$('rm').onclick=menu;$('cam').onclick=()=>{cfg.cam=(cfg.cam+1)%3;save()};
 $('horn').addEventListener('pointerdown',()=>{beep(420,.45,.22,'sawtooth');beep(525,.45,.18,'sawtooth')});
 const pedal=(id,k)=>{const e=$(id);let x0=0,pid=null;const off=ev=>{if(pid!==null&&ev.pointerId!==pid)return;pid=null;inp[k]=0;inp.sw=0;e.classList.remove('on')};e.addEventListener('pointerdown',ev=>{ev.preventDefault();pid=ev.pointerId;try{e.setPointerCapture(pid)}catch(q){}x0=ev.clientX;inp[k]=1;e.classList.add('on')});e.addEventListener('pointermove',ev=>{if(ev.pointerId===pid)inp.sw=clamp((ev.clientX-x0)/70,-1,1)});e.addEventListener('pointerup',off);e.addEventListener('pointercancel',off)};pedal('brake','brk');pedal('gas','gas');
 const K={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1};const held={};const kk=(e,d)=>{if(e.target.tagName==='INPUT')return;held[e.code]=d;inp.key=(held.ArrowRight||held.KeyD?1:0)-(held.ArrowLeft||held.KeyA?1:0);if(e.code==='ArrowUp'||e.code==='KeyW')inp.gas=d;if(e.code==='ArrowDown'||e.code==='KeyS'||e.code==='Space')inp.brk=d;if(d&&e.code==='Escape')window.onBack()};addEventListener('keydown',e=>kk(e,1));addEventListener('keyup',e=>kk(e,0));addEventListener('contextmenu',e=>e.preventDefault())}
/* ---------- loop, with automatic resolution ---------- */
let pr=Math.min(devicePixelRatio||1,1.75),lt=0,fa=16;function size(){R.setPixelRatio(pr);R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}addEventListener('resize',size);
function step(dt){if(st==='count'){const b=Math.ceil(cd-.6);cd-=dt;const c=Math.ceil(cd-.6);if(c!==b||$('cd').textContent===''){$('cd').textContent=c>0?bn(c):'চলো!';beep(c>0?440:880,c>0?.18:.5,.22)}if(cd<=.6){st='race';setTimeout(()=>{$('cd').textContent='';$('swipe').hidden=true},2500);setTimeout(()=>$('cd').textContent='',700)}}
 if(st==='race'||st==='done')for(let r=dt;r>0;r-=1/90)sim(Math.min(r,1/90))}
function draw(dt){for(const r of[P,...AI])pose(r,dt);for(const t of TR){const v=t.on&&st!=='menu'&&t.s<P.s+580;t.g.visible=v;if(v){const o=at(t.s,t.d,o1);t.g.position.set(o.x,o.y,o.z);t.g.rotation.set(0,o.yaw+(t.dir<0?Math.PI:0),0)}}
 camera(dt);sky.position.copy(cam.position);far.position.set(cam.position.x,-1.5,cam.position.z);if(st!=='menu'&&st!=='pause')hud();engine();R.render(scene,cam)}
function loop(t){requestAnimationFrame(loop);const raw=t-lt;lt=t;if(raw<=0)return;frame++;if(raw<200){fa+=(raw-fa)*.04;if(frame>120&&frame%60===0&&fa>27&&pr>.7&&!window.__auto){pr=Math.max(.7,pr*.85);size()}}const dt=st==='pause'?0:Math.min(raw/1000,.06);step(dt);draw(dt)}
async function boot(){await Promise.all(['500','700'].map(w=>document.fonts.load(w+' 30px HS','বনপাড়া250')));await new Promise(r=>setTimeout(r,40));const w=buildWorld(scene);mat=w.mat;shMat=w.shadowMat;wg=wheelGeo();for(let i=0;i<8;i++)bikes.push(mkBike(i));mkTraffic();setTime();mapBase();dialBase();bind();size();menu();$('load').remove();requestAnimationFrame(loop);
 window.__g={get P(){return P},get AI(){return AI},get st(){return st},start,step,draw,cfg,info:()=>R.info.render,order,tm:()=>tm,warp:(s,d=0)=>{P.s=s;P.d=d;TR.forEach((t,i)=>place(t,s+30+i*40))},view:(s,d,h,ls,ld,lh)=>{cam.clearViewOffset();const a=at(s,d);cam.position.set(a.x,h,a.z);const f=at(ls,ld);cam.up.set(0,1,0);cam.fov=60;cam.updateProjectionMatrix();cam.lookAt(f.x,lh,f.z);sky.position.copy(cam.position);far.position.set(a.x,-1.5,a.z);R.render(scene,cam)}}}
boot().catch(e=>{const l=$('load');if(l)l.textContent='গেম চালু হয়নি: '+e.message;console.error(e)});
