import * as T from 'three';
import {B,at,local,facing,rnd,pick,elev,half,roundK,bump,smooth,BRIDGES,ROUNDS,ST,S0,SMAX,LEN,bus,truck,cng,van,car,person} from './core.js';
const GY=-1.2;const CH=150;
export const STOPS=[{s:0,n:'বনপাড়া বাজার'},{s:330,n:'বনপাড়া বাইপাস'},{s:1330,n:'আহমেদপুর বাজার'},{s:2080,n:'হয়বতপুর বাজার'},{s:2800,n:'দত্তপাড়া বাজার'},{s:3420,n:'নাটোর বাস টার্মিনাল'},{s:3600,n:'বড় হরিশপুর বাইপাস'},{s:3930,n:'মাদ্রাসা মোড়'}];
const ZONES=[[-150,290,'বনপাড়া',1],[375,520,'বনপাড়া',.7],[1225,1475,'আহমেদপুর',1],[1985,2195,'হয়বতপুর',.9],[2765,2935,'দত্তপাড়া',.9],[3290,3565,'হরিশপুর',1],[3640,3890,'নাটোর',1],[3970,4240,'নাটোর',1]];
const zone=s=>ZONES.find(z=>s>=z[0]&&s<=z[1]);
const pad=s=>{let p=11;for(const z of ZONES)p=Math.max(p,11+25*(1-smooth(0,14,Math.max(z[0]-s,s-z[1]))));return Math.max(p,half(s)+9)};
const SH=['মায়ের দোয়া স্টোর','ভাই ভাই হোটেল','চায়ের আড্ডা','মদিনা ফার্মেসী','মোবাইল সার্ভিসিং','মিষ্টান্ন ভাণ্ডার','হার্ডওয়্যার হাউজ','বস্ত্র বিতান'];
const PL=['বনপাড়া','আহমেদপুর','হয়বতপুর','দত্তপাড়া','হরিশপুর','নাটোর'];
const LM=['বনপাড়া বাইপাস চত্বর','বড় হরিশপুর বাইপাস','স্বাধীনতা চত্বর, নাটোর','ফিলিং স্টেশন','হাসপাতাল','বনপাড়া প্রাথমিক বিদ্যালয়','ফায়ার সার্ভিস ও সিভিল ডিফেন্স','কারবালা মসজিদ','কারবালা দাখিল মাদ্রাসা','আহমেদপুর ডিগ্রী কলেজ','আহমেদপুর জামে মসজিদ','বড়াল নদী','হয়বতপুর জামে মসজিদ','হয়বতপুর কলেজ','দত্তপাড়া মডেল ডিগ্রী কলেজ','দত্তপাড়া জামে মসজিদ','নারদ নদ','বিসিক শিল্পনগরী, নাটোর','নাটোর জেলা কারাগার','নাটোর পুলিশ লাইন','নাটোর বাস টার্মিনাল','ঢাকা • রাজশাহী কাউন্টার','শের-ই-বাংলা উচ্চ বিদ্যালয়','মাদ্রাসা মসজিদ','নাটোরের কাঁচাগোল্লা','পলিটেকনিক ইনস্টিটিউট','হিমাগার','আবাসিক হোটেল'];
const BIG=[['বনপাড়া বাজার','বড়াইগ্রাম, নাটোর'],['বনপাড়া বাইপাস','↑ নাটোর   → পাবনা'],['আহমেদপুর বাজার','↑ নাটোর'],['হয়বতপুর বাজার','↑ নাটোর'],['দত্তপাড়া বাজার','↑ নাটোর'],['নাটোর বাস টার্মিনাল','বড় হরিশপুর'],['বড় হরিশপুর বাইপাস','← রাজশাহী   ↑ নাটোর শহর'],['মাদ্রাসা মোড়','→ বগুড়া   ↑ নাটোর শহর'],['রেস শুরু','বনপাড়া → নাটোর'],['সমাপ্ত','মাদ্রাসা মোড়, নাটোর'],['স্বাগতম নাটোর','কাঁচাগোল্লার শহর'],['নাটোর জেলা কারাগার','']];
const R={};
function atlas(){const c=document.createElement('canvas');c.width=c.height=2048;const x=c.getContext('2d');x.textAlign='center';x.textBaseline='middle';
 const pal=[['#b3201b','#ffe14d'],['#0d5fa8','#fff'],['#0b7040','#fff'],['#f2c21a','#a01414'],['#fff','#b3201b'],['#4a2377','#ffe14d'],['#e9641c','#fff'],['#102b4e','#7fe3ff']];
 const fit=(t,X,Y,w,sz,f)=>{x.font=`700 ${sz}px HS`;const m=x.measureText(t).width;if(m>w)x.font=`700 ${sz*w/m|0}px HS`;x.fillStyle=f;x.fillText(t,X,Y)};
 const reg=(k,X,Y,w,h)=>R[k]=[(X+2)/2048,1-(Y+h-2)/2048,(X+w-2)/2048,1-(Y+2)/2048];
 let i=0;const cell=()=>{const p=[(i%4)*512,(i/4|0)*80];i++;return p};
 PL.forEach((p,a)=>{for(let j=0;j<6;j++){const[X,Y]=cell(),P=pal[(a*3+j*5)%8],t=SH[(a*2+j)%8];x.fillStyle=P[0];x.fillRect(X,Y,512,80);x.strokeStyle=P[1];x.lineWidth=4;x.strokeRect(X+5,Y+5,502,70);fit(t,X+256,Y+31,480,40,P[1]);fit(p+(p==='নাটোর'?' সদর':' বাজার, নাটোর'),X+256,Y+62,460,20,P[1]);reg(p+j,X,Y,512,80)}});
 LM.forEach(t=>{const[X,Y]=cell();const g=/মসজিদ/.test(t)?['#0b6b43','#fff']:/নদ/.test(t)?['#0b5d8f','#fff']:/পুলিশ|কারাগার/.test(t)?['#12244d','#fff']:/ফায়ার|হাসপাতাল/.test(t)?['#fff','#c4161c']:/কাঁচা/.test(t)?['#fff3d0','#a01414']:/চত্বর|বাইপাস/.test(t)?['#0b5d34','#fff']:['#f7f4ea','#123c7a'];x.fillStyle=g[0];x.fillRect(X,Y,512,80);x.strokeStyle=g[1];x.lineWidth=3;x.strokeRect(X+6,Y+6,500,68);fit(t,X+256,Y+44,480,46,g[1]);reg(t,X,Y,512,80)});
 BIG.forEach((t,j)=>{const X=(j%2)*1024,Y=1280+(j/2|0)*128,bg=j===8?'#111':j===9?'#a81616':j===11?'#12244d':'#0a6a3c';x.fillStyle=bg;x.fillRect(X,Y,1024,128);x.strokeStyle='#fff';x.lineWidth=5;x.strokeRect(X+8,Y+8,1008,112);fit(t[0],X+512,Y+(t[1]?48:68),960,t[1]?66:80,'#fff');if(t[1])fit(t[1],X+512,Y+99,900,34,'#ffe27a');reg('G'+j,X,Y,1024,128)});
 const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;return tx}
const WALL=['#e8d9b8','#d99a6c','#a8c8b0','#e3b6ae','#b7c9dc','#efe6d2','#d8c06a','#c9b3d4','#f0f0ea'];
const TIN=['#9aa3a8','#8b5a44','#7f8d95','#a34b38','#6f7f86'];
export function buildWorld(scene,day){
 const tex=atlas();
 const chunks={},ck=s=>{const k=Math.floor(s/CH);return chunks[k]||(chunks[k]={b:new B(),g:new B(),s:new B()})};
 // shadows are stored flat in s-builder
 const shade=(s,d,r,y=.03)=>{const o=at(s,d),b=ck(s).s;b.M.identity();const Y=(Math.abs(d)<pad(s)-1?o.y:GY)+y;b.sign2?0:0;const P=[[-r,-r],[r,-r],[r,r],[-r,r]];const uv=[[0,0],[1,0],[1,1],[0,1]];b.uv=b.uv||[];for(const i of[0,2,1,0,3,2]){b.p.push(o.x+P[i][0],Y,o.z+P[i][1]);b.n.push(0,1,0);b.uv.push(...uv[i])}};
 const F=(s,d,y)=>{const c=ck(s);c.b.M.copy(facing(s,d,y));c.g.M.copy(c.b.M);return c};
 const L=(s,d,rot=0)=>{const c=ck(s);c.b.M.copy(local(s,d,rot));c.g.M.copy(c.b.M);return c};
 const res=[];const reserve=(s,w,side)=>res.push([s-w/2,s+w/2,side]);const free=(a,b,side)=>!res.some(r=>r[2]===side&&a<r[1]&&b>r[0]);
 /* ---- road, embankment ---- */
 const rb={};const strip=(s,d0,d1,y0,y1,c)=>{const e=s+ST*2,b=ck(s).b;b.M.identity();const a=at(s,d0(s)),A=at(s,d1(s)),f=at(e,d0(e)),g=at(e,d1(e));b.quad([[a.x,y0(s),a.z],[A.x,y1(s),A.z],[g.x,y1(e),g.z],[f.x,y0(e),f.z]],c,1)};
 const AS=['#4a4c50','#48494d','#4c4e51'];
 for(let s=S0;s<SMAX-8;s+=ST*2){const br=BRIDGES.some(b=>Math.abs(s-b)<15),i=Math.round(s/4);
  strip(s,q=>-half(q),q=>half(q),elev,elev,AS[(i*7%11)%3]);
  const z=zone(s),dirt=z?'#a98f68':'#8f8a55';
  for(const k of[-1,1]){if(!br){strip(s,q=>k*half(q),q=>k*pad(q),q=>elev(q)-.02,q=>elev(q)-.06,dirt);strip(s,q=>k*pad(q),q=>k*(pad(q)+3+elev(q)*1.6),q=>elev(q)-.06,()=>GY-.05,'#5f8a3a')}
   strip(s,q=>k*(half(q)-.75),q=>k*(half(q)-.6),q=>elev(q)+.025,q=>elev(q)+.025,'#e9e9e2');
   if(roundK(s)>.05&&i%2)strip(s,q=>k*(half(q)),q=>k*(half(q)+.5),q=>elev(q)+.2,q=>elev(q)+.2,'#e8c21c')}
  if(roundK(s)<.02&&i%3<2)strip(s,()=>-.09,()=>.09,q=>elev(q)+.025,q=>elev(q)+.025,(s>100&&s<4100&&zone(s))?'#f1c22b':'#f0f0ea')}
 /* ---- fields on a world grid ---- */
 const cells={},CS=30;for(let s=S0;s<SMAX;s+=14)for(let d=-330;d<=330;d+=22){const o=at(s,d),k=Math.floor(o.x/CS)+','+Math.floor(o.z/CS);if(!cells[k]||Math.abs(d)<cells[k][1])cells[k]=[s,Math.abs(d)]}
 const FC=['#6fa83a','#7fb542','#5f9a35','#8fbe4a','#c9b648','#d8c45a','#5c9440','#94b850','#a8904f'];
 for(const k in cells){const[a,b]=k.split(',').map(Number),s=cells[k][0],B_=ck(s).b;B_.M.identity();const x=a*CS,z=b*CS,pond=cells[k][1]>45&&rnd()<.035;const y=GY-(pond?.05:0);B_.quad([[x,y,z],[x,y,z+CS],[x+CS,y,z+CS],[x+CS,y,z]],pond?'#4d8aa0':'#5e8a3c',1);
  if(!pond){const c=FC[Math.abs((a*31+b*17+((a*b)%7))%FC.length)];B_.quad([[x+.5,y+.04,z+.5],[x+.5,y+.04,z+CS-.5],[x+CS-.5,y+.04,z+CS-.5],[x+CS-.5,y+.04,z+.5]],c,1)}}
 /* ---- vegetation ---- */
 const GR=['#3f7d2c','#4c8c33','#356d2a','#5a9838','#2f6a35'];
 const gy=(s,d)=>Math.abs(d)<pad(s)?elev(s)-.05:Math.abs(d)<pad(s)+3+elev(s)*1.6?GY*.6:GY;
 const tree=(s,d,h=rnd(6,10))=>{const o=at(s,d),b=ck(s).b,y=gy(s,d);b.M.makeRotationY(rnd(6)).setPosition(o.x,y,o.z);const c=pick(GR);b.g('cyl5',0,h*.25,0,.6,h*.55,.6,'#6b5138');b.g('ico',0,h*.68,0,h*.72,h*.55,h*.72,c);b.g('ico',h*.2,h*.55,h*.13,h*.45,h*.36,h*.45,pick(GR));b.g('ico',-h*.18,h*.8,-h*.1,h*.42,h*.36,h*.42,c);if(Math.abs(d)<40)shade(s,d,h*.42,y===GY?.1:.03)};
 const palm=(s,d,h=rnd(8,12))=>{const o=at(s,d),b=ck(s).b;b.M.makeRotationY(rnd(6)).setPosition(o.x,gy(s,d),o.z);b.g('cyl5',0,h/2,0,.55,h,.55,'#5c4a38');for(let i=0;i<8;i++){const a=i*.785;b.g('pyr',Math.cos(a)*1.3,h+.3-(i%2)*.4,Math.sin(a)*1.3,.9,2.8,.12,i%2?'#3c7a2e':'#4f8f36',Math.sin(a)*1.3,-a,-Math.cos(a)*1.3)}b.g('ico',0,h,0,1.4,1.2,1.4,'#386b2b')};
 const banana=(s,d)=>{const o=at(s,d),b=ck(s).b;b.M.makeRotationY(rnd(6)).setPosition(o.x,gy(s,d),o.z);b.g('cyl5',0,1.2,0,.4,2.4,.4,'#7f9a4a');for(let i=0;i<6;i++){const a=i*1.05;b.g('ico',Math.cos(a)*.9,2.7,Math.sin(a)*.9,2,.12,.6,'#6cb03c',0,-a,.5)}};
 const hut=(s,d)=>{const c=F(s,d,gy(s,d)).b;c.b(0,0,0,6,2.6,4,pick(['#a5774b','#c7a06a','#8fa9b5'])).g('roof',0,2.5,0,7,1.6,5.4,pick(TIN)).b(0,0,2.02,1,1.9,.06,'#4a3322');if(rnd()<.5){c.g('cone',5,1.3,0,3.4,2.8,3.4,'#d9b454')}};
 /* ---- buildings: front is +z at z=0, body goes back ---- */
 const shop=(s,side,w,z)=>{const c=F(s,side*(half(s)+5.5)),b=c.b,h=3.1,t=rnd();const k=z[2]+Math.floor(rnd(6));
  if(t<.45*z[3]){const f=1+Math.ceil(rnd(2.4)),H=h*f,col=pick(WALL);b.b(0,0,-4.5,w-.3,H,9,col).b(0,H,-4.5,w,.35,9.3,'#d9d4c6');for(let i=1;i<f;i++){b.b(0,i*h-.12,.5,w-.3,.14,1.2,'#d9d4c6').b(0,i*h+.75,1.05,w-.4,.07,.07,'#777').b(0,i*h+.4,1.05,w-.4,.05,.05,'#777');const nw=Math.max(1,w/2.6|0);for(let j=0;j<nw;j++){const x=(j-(nw-1)/2)*2.4;b.b(x,i*h+.7,.01,1.2,1.3,.08,'#274455').b(x,i*h+.6,.03,1.4,.1,.2,'#eee')}}
   b.b(w/2-1.2,H+.35,-5,1.6,1.6,1.6,'#1b1d20');b.b(0,.1,.02,w-.8,2.2,.05,pick(['#5a6b74','#37474f','#6d4c41']));c.g.sign(0,2.65,.62,w-.6,.95,R[k]);b.b(0,2.15,.3,w-.5,1,.6,'#444')}
  else{b.b(0,0,-3,w-.3,2.9,6,pick(['#8d6e4f','#9fb3b8','#c2a878','#7c9a8a'])).b(0,.1,.03,w-.9,2.1,.05,'#2a2420').g('box',0,2.95,-1.9,w,.1,8.4,pick(TIN),.13).b(-w/2+.3,0,1.9,.12,2.5,.12,'#5a4634').b(w/2-.3,0,1.9,.12,2.5,.12,'#5a4634');b.b(0,0,.7,w-1.4,.75,.8,'#7a5a3a');for(let i=0;i<4;i++)b.b((i-1.5)*w*.18,.75,.7,.5,.35,.5,pick(['#d9482b','#e6b422','#4f9a3a','#e8e2d0','#a33a66']));c.g.sign(0,2.85,2.05,w-.7,.9,R[k])}
  if(rnd()<.6)person(b,rnd(-w/3,w/3),0,rnd(1.6,2.9),pick(['#c33','#fff','#3a7','#e8b23a','#469','#a4c']),pick(['#345','#444','#6a4a7a','#d8d3c5']));if(rnd()<.2)shade(s,side*(half(s)+3),1)};
 const mosque=(s,side,name,dd=16,col='#f2f0e6')=>{reserve(s,24,side);const c=F(s,side*dd),b=c.b,g='#1d8a5a';b.b(0,0,-6,14,5,10,col).b(0,5,-6,14.6,.4,10.6,g).g('cyl',0,5.8,-6,6,1.2,6,col).g('dome',0,6.4,-6,6.4,7,6.4,g).g('cone',0,10.3,-6,.5,1.6,.5,'#e8c33a');for(const x of[-4.6,4.6])b.g('dome',x,5.3,-3.4,3,3.4,3,g);for(let i=-2;i<=2;i++)b.b(i*2.5,.3,-.98,1.3,2.8,.1,'#245b4a').g('cyl',i*2.5,3.1,-.98,1.3,.1,1.3,'#245b4a',Math.PI/2);
  for(const x of[-8,8]){b.g('cyl',x,6,-1.5,1.4,12,1.4,col).g('cyl',x,9,-1.5,2.1,.3,2.1,g).g('cyl',x,12.1,-1.5,2.1,.3,2.1,g).g('dome',x,12.2,-1.5,1.7,2.4,1.7,g)}c.g.sign(0,4.35,-.9,7,1.1,R[name])};
 const block=(s,side,name,w=22,f=2,col='#efe2bd',trim='#a33f2e',dd=17,sh=1.4)=>{reserve(s,w+3,side);const c=F(s,side*dd),b=c.b,H=3.3*f;b.b(0,0,-5,w,H,9,col).b(0,H,-5,w+.6,.4,9.6,trim).b(0,0,-5,w+.1,.6,9.1,trim);for(let i=0;i<f;i++)for(let x=-w/2+1.6;x<w/2-1;x+=2.7)b.b(x,i*3.3+1,-.48,1.4,1.5,.1,'#2b4a5c').b(x,i*3.3+.85,-.4,1.6,.12,.25,trim);b.b(0,0,-.2,2.6,2.7,.9,trim).b(0,2.8,.5,5,.3,3,trim);for(const x of[-2.2,2.2])b.b(x,0,1.7,.3,2.8,.3,'#eee');c.g.sign(0,H+.4+sh/2,-.3,Math.min(w-2,sh*6.4),sh,R[name]);b.b(0,H+.4,-.4,Math.min(w-2,sh*6.4)+.2,sh+.05,.1,'#555');
  b.g('cyl',w/2-2,4,3,.1,8,.1,'#ddd').b(w/2-1.1,7,3,1.7,1.05,.04,'#0b6b43').g('cyl',w/2-1.2,7.55,3,.6,.07,.6,'#d8232a',Math.PI/2)};
 const station=(s,side)=>{reserve(s,26,side);const c=F(s,side*17),b=c.b;b.b(0,0,-1,24,.05,16,'#77797c').b(0,5,0,16,.9,9,'#fff').b(0,5.25,0,16.1,.35,9.1,'#d8232a');for(const x of[-6,6])for(const z of[-3,3])b.b(x,0,z,.5,5,.5,'#eee');for(const x of[-3.5,3.5])b.b(x,.05,0,1,.25,3,'#ccc').b(x,.3,.8,.7,1.7,.5,'#d8232a').b(x,.3,-.8,.7,1.7,.5,'#1c7f46').b(x,1.4,1.07,.5,.4,.03,'#eee');b.b(0,0,-9,14,3.5,4,'#e9ecee').b(0,.9,-6.98,10,1.6,.06,'#28485a');c.g.sign(0,5.45,4.6,7,.85,R['ফিলিং স্টেশন']);b.b(11,0,6,.3,5,.3,'#bbb').b(11,3.6,6,2.4,2.4,.3,'#d8232a').b(11,4.2,6.17,1.7,1.2,.03,'#fff');b.M.multiply(new T.Matrix4().makeRotationY(1.57).setPosition(3,0,2));truck(b,pick(['#e0a516','#2c6fb0']))};
 const parked=(s,d,rot,fn,...a)=>{const c=L(s,d,rot);fn(c.b,...a);shade(s,d,2.2)};
 const gantry=(s,i)=>{const h=half(s)+1.6,c=L(s,0);for(const k of[-1,1])c.b.b(k*h,0,0,.4,8,.4,'#8d9499');c.b.b(0,6.6,-.1,h*2,.25,.25,'#8d9499').b(0,8,-.1,h*2,.25,.25,'#8d9499').b(0,5.95,-.15,13.4,1.75*1.05,.12,'#4a4f52');c.g.sign(0,6.85,.0,13.4,1.68,R['G'+i])};
 const arch=(s,i,c1,c2)=>{const h=half(s)+1.2,c=L(s,0);for(const k of[-1,1]){c.b.b(k*h,0,0,1.1,7.6,1.1,c1);for(let j=0;j<4;j++)c.b.b(k*h,j*1.9+.6,0,1.16,.7,1.16,c2)}c.b.b(0,6.4,0,h*2+1.2,2.3,.9,c1);c.g.sign(0,7.55,.47,15,1.9,R['G'+i]);for(let j=0;j<12;j++)c.b.g('pyr',(j-5.5)*1.25,6,.3,.9,.9,.05,j%2?c2:'#e8c21c',Math.PI)};
 const shelter=(s,side)=>{reserve(s,9,side);const c=F(s,side*(half(s)+4.3)),b=c.b;b.b(0,0,-1,7,2.6,.15,'#d8c9a5').b(0,2.6,0,7.6,.15,2.8,'#1c7f46').b(0,.45,-.5,6,.12,.6,'#7a5a3a');for(const x of[-3.4,3.4])b.b(x,0,1,.15,2.6,.15,'#777');for(let i=0;i<4;i++)person(b,-2.4+i*1.5,0,rnd(.2,1.2),pick(['#c33','#fff','#3a7','#e8b23a','#469']),pick(['#345','#444','#6a4a7a']))};
 /* ---- roundabouts ---- */
 const round=(s,kind)=>{const c=L(s,0),b=c.b;b.g('cyl',0,.2,0,13,.45,13,'#e8c21c').g('cyl',0,.27,0,12.2,.45,12.2,'#5d9a3c');for(let i=0;i<10;i++){const a=i*.628;b.g('ico',Math.cos(a)*5,.8,Math.sin(a)*5,1,.9,1,i%2?'#3f7d2c':'#c93a5e')}
  if(kind===0){b.g('cyl',0,.9,0,6,1,6,'#e8e2d2').g('cyl',0,1.6,0,4.4,.6,4.4,'#b3201b');for(let i=0;i<3;i++){const a=i*2.094;b.bar([Math.cos(a)*1.6,1.8,Math.sin(a)*1.6],[Math.cos(a)*.25,10,Math.sin(a)*.25],.55,'#f2efe4')}b.g('sph',0,10.4,0,1.7,1.7,1.7,'#d8232a').g('tor',0,6,0,2.4,2.4,1.2,'#e8c21c',Math.PI/2)}
  if(kind===1){b.g('cyl',0,.8,0,7,.8,7,'#d8dde0').g('cyl',0,1.15,0,6.2,.15,6.2,'#5fb4d6').g('cyl',0,2.2,0,1,2.4,1,'#eee').g('cyl',0,3.4,0,3.6,.3,3.6,'#d8dde0').g('cone',0,4.6,0,1.8,2.4,1.8,'#bfe6f5');b.g('cyl',0,9,0,.35,12,.35,'#9aa0a4');for(let i=0;i<6;i++){const a=i*1.047;b.b(Math.cos(a)*1.3,14.6,Math.sin(a)*1.3,.7,.35,.7,'#fff6cf')}}
  if(kind===2){b.b(0,.4,0,6.5,.8,6.5,'#c9c2b0').b(0,1.2,0,5,.6,5,'#a33f2e');for(let i=-2;i<=2;i++){const h=9-Math.abs(i)*1.8;b.b(i*1.15,1.8,0,.55,h,.7,'#f4f1e8')}b.g('cyl',0,8.6,-.3,3.2,.2,3.2,'#d8232a',Math.PI/2);b.b(0,1.8,-.7,6.2,2.6,.15,'#0b6b43');b.g('cyl',3.6,5,1.6,.1,10,.1,'#ddd').b(4.5,8.8,1.6,1.8,1.1,.04,'#0b6b43').g('cyl',4.4,9.35,1.6,.62,.07,.62,'#d8232a',Math.PI/2)}
  const nm=['বনপাড়া বাইপাস চত্বর','বড় হরিশপুর বাইপাস','স্বাধীনতা চত্বর, নাটোর'][kind];b.b(0,1.1,4.2,6.6,1.15,.15,'#ddd');c.g.sign(0,1.68,4.3,6.4,1,R[nm]);
  // crossing roads
  const cr=kind===1?-1:1;for(const k of kind===0?[-1,1]:[cr]){const c=L(s,k*75);c.b.b(0,GY,0,130,1.19,10,'#4b4d51').b(0,GY-.02,0,130,.95,14,'#a98f68');for(let x=-60;x<60;x+=8)c.b.b(x,-.03,0,3,.02,.16,'#eee');reserve(s,34,k);parked(s+2.6,k*36,Math.PI/2,bus,pick(['#1f6fb2','#c8322b']),'#fff');parked(s-2.6,k*52,-Math.PI/2,truck)}
  reserve(s,26,1);reserve(s,26,-1)};
 round(330,0);round(3600,1);round(3930,2);
 for(const[d,s]of[[14,316],[-14,350],[-15,318],[15,3582],[-15,3618],[14,3622],[14,3912],[-14,3914],[-15,3948]])parked(s,d*1.25,rnd(6),pick([cng,van]));
 /* ---- bridges & rivers ---- */
 BRIDGES.forEach((s,i)=>{const o=at(s,0),b=ck(s).b;reserve(s,46,1);reserve(s,46,-1);b.M.copy(local(s,0)).setPosition(o.x,0,o.z);b.quad([[-330,GY+.12,-14],[-330,GY+.12,14],[330,GY+.12,14],[330,GY+.12,-14]],'#3f86a6',1);b.quad([[-330,GY+.08,-19],[-330,GY+.08,19],[330,GY+.08,19],[330,GY+.08,-19]],'#b89f6e',1);
  b.b(0,GY,-7,13,o.y-GY-.5,1.2,'#8d9092').b(0,GY,7,13,o.y-GY-.5,1.2,'#8d9092').b(0,o.y-.7,0,15.4,.65,31,'#9c9fa1');
  for(const k of[-1,1]){for(let z=-24;z<=24;z+=3){const y=elev(s-z);b.b(k*7.6,y-.2,z,.3,1.3,.3,'#f2f2ee')}for(let z=-24;z<24;z+=3){const a=elev(s-z),e=elev(s-z-3);b.bar([k*7.6,a+1,z],[k*7.6,e+1,z+3],.22,z%2?'#d8232a':'#f2f2ee','box');b.bar([k*7.6,a+.5,z],[k*7.6,e+.5,z+3],.16,'#f2f2ee','box')}}
  for(const[x,z]of[[-40,3],[55,-4],[28,2]]){b.g('sph',x,GY+.3,z,6,1,1.7,'#4a3423').b(x-.6,GY+.5,z,2.4,1,1.3,'#b8925a')}
  const c=F(s-44,-9.6);c.b.b(-2,0,0,.15,2.6,.15,'#888').b(2,0,0,.15,2.6,.15,'#888');const L2=L(s-44,-10);L2.b.b(-1.8,0,0,.15,2.6,.15,'#888').b(1.8,0,0,.15,2.6,.15,'#888');L2.g.sign(0,2.8,.1,4.6,.9,R[i?'নারদ নদ':'বড়াল নদী'])});
 /* ---- named places in real order ---- */
 arch(0,8,'#1a1c20','#e8c21c');arch(60,0,'#0b6b43','#d8232a');gantry(262,1);
 block(372,-1,'বনপাড়া প্রাথমিক বিদ্যালয়',20,2,'#f0dfa8','#1d7a4a');block(292,-1,'হাসপাতাল',14,3,'#eef2f3','#c4161c',18);station(450,-1);
 block(640,-1,'ফায়ার সার্ভিস ও সিভিল ডিফেন্স',20,2,'#d8433a','#fff',18,1.6);
 mosque(940,-1,'কারবালা মসজিদ');block(975,-1,'কারবালা দাখিল মাদ্রাসা',24,1,'#dfe8d2','#1d7a4a');shelter(960,1);
 gantry(1205,2);block(1248,-1,'আহমেদপুর ডিগ্রী কলেজ',28,3,'#e8cfa0','#8a2f23',20);mosque(1342,-1,'আহমেদপুর জামে মসজিদ',15);shelter(1328,1);station(1440,1);
 gantry(1965,3);mosque(2062,1,'হয়বতপুর জামে মসজিদ',15,'#e4eef0');shelter(2082,-1);station(2212,1);block(2240,-1,'হয়বতপুর কলেজ',26,2,'#f0e6d0','#2b5d8f',19);
 // brick kiln
 {const s=2325;reserve(s,70,1);const c=F(s,62,GY).b;c.g('cyl',0,14,0,3.2,28,3.2,'#a3472f').g('cyl',0,24,0,2.9,1,2.9,'#f0ede4').b(0,0,0,44,3,18,'#9b4a32').b(0,3,0,40,.5,14,'#7a6a58');for(let i=0;i<8;i++)c.b(-24+i*7,0,16,5,1.6,2,'#b5563a')}
 station(2600,-1);block(2650,-1,'দত্তপাড়া মডেল ডিগ্রী কলেজ',26,2,'#e6d3c0','#7a2f55',19);block(2655,1,'হিমাগার',30,3,'#c9d4da','#4a6b7c',26,2);
 gantry(2752,4);shelter(2798,-1);mosque(2822,1,'দত্তপাড়া জামে মসজিদ',15);block(2875,1,'বিসিক শিল্পনগরী, নাটোর',30,2,'#c7c2b4','#49606e',20,1.7);
 // jail: long high wall, gate, watch towers
 {const s=3120;reserve(s,96,1);const c=F(s,17),b=c.b;b.b(-26,0,0,40,6,.7,'#d9b18a').b(26,0,0,40,6,.7,'#d9b18a').b(0,0,-1,12,8,4,'#c4473a').b(0,0,1.05,4.6,5,.15,'#23303a').b(-26,6,0,40,.4,1,'#a33f2e').b(26,6,0,40,.4,1,'#a33f2e');c.g.sign(0,6.6,1.1,11,1.4,R['নাটোর জেলা কারাগার']);for(const x of[-46,46]){b.b(x,0,-1,3,9,3,'#d9b18a').b(x,9,-1,4,2,4,'#28485a').g('pyr',x,11.8,-1,5,1.8,5,'#a33f2e')}b.b(0,0,-32,60,7,12,'#e6d6bd')}
 block(3105,-1,'নাটোর পুলিশ লাইন',30,3,'#dfe4ea','#12244d',20,1.8);station(3262,1);arch(3215,10,'#0b6b43','#e8c21c');
 block(3345,-1,'পলিটেকনিক ইনস্টিটিউট',26,4,'#e8cfa0','#5b7a34',20);
 gantry(3372,5);{const s=3428;reserve(s,86,1);const c=F(s,38),b=c.b;b.b(0,-.06,8,84,.1,46,'#6d6f73').b(0,0,-8,46,5,10,'#f0ebdd').b(0,5,-6,50,.5,16,'#1c7f46').b(0,5.5,-8,24,3.4,9,'#f0ebdd').b(0,8.9,-8,25,.4,10,'#1c7f46');for(let x=-21;x<=21;x+=6)b.b(x,0,1.5,.5,5,.5,'#fff');for(let x=-20;x<=20;x+=4)b.b(x,1,-2.98,2.4,2,.05,'#28485a');c.g.sign(0,7.3,-3.4,16,2.5,R['নাটোর বাস টার্মিনাল']);
  const cs=[['#1f6fb2','#fff'],['#c8322b','#f4c430'],['#2a8a4a','#fff'],['#f0f0ea','#c8322b'],['#e07b1c','#fff'],['#5a2d86','#f4c430']];for(let i=0;i<9;i++)parked(s-34+i*8.2,24,Math.PI/2+(i%2?Math.PI:0),bus,...cs[i%6]);for(const x of[-20,-8,6,18])person(b,x,0,5,pick(['#c33','#fff','#3a7']),'#345')}
 block(3480,-1,'আবাসিক হোটেল',12,4,'#e3b6ae','#8a2f23',15);block(3545,1,'ঢাকা • রাজশাহী কাউন্টার',16,1,'#f0ebdd','#0d5fa8',26);gantry(3542,6);
 block(3665,-1,'শের-ই-বাংলা উচ্চ বিদ্যালয়',26,2,'#f0dfa8','#a33f2e',18);{reserve(3700,9,1);const c=F(3700,half(3700)+5.5);c.b.b(0,0,-4.5,9,6.4,9,'#fff3d0').b(0,6.4,-4.5,9.4,.4,9.4,'#a01414').b(0,.1,.02,8,2.2,.05,'#7a4a2a');c.g.sign(0,3.2,.1,8.6,1.4,R['নাটোরের কাঁচাগোল্লা'])}
 gantry(3868,7);station(3890,1);mosque(3985,1,'মাদ্রাসা মসজিদ',15);arch(LEN,9,'#7a1010','#fff');
 /* ---- fill bazars with shops ---- */
 for(const z of ZONES)for(const k of[-1,1])for(let s=z[0];s<z[1];){const w=rnd(5,8.5);if(free(s,s+w,k)&&roundK(s+w/2)<.4){shop(s+w/2,k,w,z);s+=w}else s+=2}
 for(const z of ZONES)for(let s=z[0]+5;s<z[1];s+=rnd(9,20)){const k=rnd()<.5?-1:1;if(half(s)<8&&BRIDGES.every(b=>Math.abs(b-s)>40)){const f=pick([van,van,cng,cng,car]);parked(s,k*9.3,k<0?0:Math.PI,f,...(f===car?[pick(['#dfe3e6','#8a1c1c','#2b3a4a'])]:[]))}}
 /* ---- countryside ---- */
 const near=s=>BRIDGES.some(b=>Math.abs(s-b)<24);
 for(let s=S0+10;s<SMAX-20;s+=4){const z=zone(s);for(const k of[-1,1]){if(!z&&!near(s)&&free(s-3,s+3,k)&&half(s)<8){if(rnd()<.34)(rnd()<.13?palm:tree)(s,k*rnd(12.5,15));if(rnd()<.12)banana(s,k*rnd(17,26))}
  if(rnd()<.17&&!near(s)&&free(s-8,s+8,k))(rnd()<.25?palm:tree)(s,k*rnd(42,150));if(rnd()<.022&&!z&&!near(s)&&free(s-12,s+12,k)){const d=k*rnd(28,60);hut(s,d);tree(s+6,d+k*5);banana(s-6,d+k*3)}
  if(rnd()<.016&&!z&&free(s-3,s+3,k)&&!near(s)){const c=F(s,k*rnd(22,40),GY).b,cl=pick(['#8a5a34','#e8e2d6','#2a2522']);c.g('box',0,1,0,1.7,.75,.6,cl).b(-1,1,0,.5,.45,.35,cl);for(const a of[-.6,.6])for(const e of[-.2,.2])c.b(a,0,e,.12,.7,.12,cl)}}}
 // electric poles
 let pp=null;for(let s=S0+20;s<SMAX-30;s+=34){if(roundK(s)>.1){pp=null;continue}const o=at(s,-(half(s)+2.6)),b=ck(s).b;b.M.makeRotationY(o.yaw).setPosition(o.x,o.y,o.z);b.g('cyl5',0,4,0,.3,8.2,.3,'#a9a9a2').b(0,7.4,0,2,.14,.14,'#666');b.M.identity();const P=[-.9,0,.9].map(x=>{const a=at(s,-(half(s)+2.6)+x);return[a.x,a.y+7.7,a.z]});if(pp)P.forEach((p,i)=>{const m=[(p[0]+pp[i][0])/2,(p[1]+pp[i][1])/2-.7,(p[2]+pp[i][2])/2];b.bar(pp[i],m,.035,'#26282a','box');b.bar(m,p,.035,'#26282a','box')});pp=P}
 // 132 kV pylons beside the highway
 for(let s=700;s<3500;s+=170){const o=at(s,120),b=ck(s).b;b.M.makeRotationY(o.yaw).setPosition(o.x,GY,o.z);for(const[x,z]of[[-3,-3],[3,-3],[3,3],[-3,3]])b.bar([x,0,z],[x*.12,30,z*.12],.3,'#9aa3a8','box');for(const y of[18,23,28])b.b(0,y,0,11,.35,.4,'#9aa3a8')}
 // km stones
 for(let s=200;s<4000;s+=200){const c=L(s,-8.2);c.b.b(0,0,0,.5,.9,.25,'#f5f5ef').b(0,.6,0,.52,.32,.27,'#e8c21c')}
 /* ---- to meshes ---- */
 const mat=new T.MeshLambertMaterial({vertexColors:true}),sm=new T.MeshLambertMaterial({map:tex,side:T.DoubleSide,emissive:'#ffffff',emissiveIntensity:.0});
 const sc=document.createElement('canvas');sc.width=sc.height=64;const x=sc.getContext('2d'),gr=x.createRadialGradient(32,32,4,32,32,32);gr.addColorStop(0,'rgba(0,0,0,.55)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);const st=new T.CanvasTexture(sc);
 const shm=new T.MeshBasicMaterial({map:st,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 let tris=0;for(const k in chunks){const c=chunks[k];for(const[b,m]of[[c.b,mat],[c.g,sm],[c.s,shm]])if(b.p.length){const g=new T.Mesh(b.geo(),m);g.matrixAutoUpdate=false;scene.add(g);tris+=b.p.length/9}delete chunks[k]}
 console.log('tris',tris|0);return{shadowMat:shm,mat}}
