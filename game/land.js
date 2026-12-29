import * as K from './core.js';import {GY,half,elev,inBig} from './core.js';
/* Seasons: 0 summer, 1 monsoon, 2 autumn, 3 late autumn, 4 winter, 5 spring.
   The land is planned in stretches so that one crop hands over to another as you ride. */
const PLAN={
 cane:[['cane','cane','plough'],['cane','cane','seedling'],['cane','cane','paddy'],['cane','golden','cane'],['cane','mustard','cane'],['cane','plough','cane']],
 rice:[['golden','golden','paddy'],['seedling','seedling','lily'],['paddy','paddy','seedling'],['golden','golden','stubble'],['seedling','stubble','mustard'],['paddy','paddy','jute']],
 veg:[['veg','maize','jute'],['jute','veg','seedling'],['veg','plough','paddy'],['veg','potato','golden'],['veg','potato','onion'],['veg','onion','maize']],
 must:[['jute','jute','golden'],['jute','seedling','jute'],['paddy','jute','plough'],['golden','plough','potato'],['mustard','mustard','onion'],['maize','paddy','tobacco']],
 onion:[['jute','maize','plough'],['jute','lily','jute'],['plough','paddy','veg'],['onion','plough','golden'],['onion','onion','mustard'],['onion','veg','maize']],
 tob:[['maize','jute','tobacco'],['jute','seedling','jute'],['paddy','plough','jute'],['tobacco','plough','golden'],['tobacco','tobacco','mustard'],['tobacco','maize','paddy']],
 maize:[['maize','maize','golden'],['jute','seedling','maize'],['paddy','maize','paddy'],['potato','golden','potato'],['potato','potato','maize'],['maize','maize','paddy']],
 mango:[['grass','grass','paddy'],['grass','grass','seedling'],['grass','grass','paddy'],['grass','grass','golden'],['grass','mustard','grass'],['grass','grass','plough']],
 litchi:[['grass','grass','veg'],['grass','grass','jute'],['grass','grass','paddy'],['grass','grass','veg'],['grass','onion','grass'],['grass','grass','onion']],
 banana:[['grass','veg','jute'],['grass','jute','seedling'],['grass','paddy','veg'],['grass','golden','veg'],['grass','potato','mustard'],['grass','veg','maize']],
 pond:[['water','water','grass'],['water','lily','water'],['water','lily','grass'],['water','water','grass'],['water','grass','water'],['water','water','grass']],
 village:[['grass','veg','plough'],['grass','seedling','jute'],['grass','paddy','veg'],['stubble','golden','grass'],['grass','mustard','veg'],['grass','paddy','veg']],
 flower:[['marigold','veg','grass'],['jute','marigold','seedling'],['marigold','paddy','veg'],['marigold','golden','veg'],['marigold','mustard','marigold'],['marigold','veg','marigold']]};
/* what each district is known for */
const MIX={natore:['cane','rice','cane','must','pond','mango','veg','village','rice','banana'],pabna:['cane','onion','litchi','veg','rice','litchi','must','village','pond','onion'],kushtia:['litchi','onion','tob','rice','cane','tob','banana','must','village','maize'],rajshahi:['cane','mango','rice','mango','onion','veg','mango','pond','village','must'],bogura:['rice','cane','maize','veg','banana','must','village','rice','flower','pond'],dhaka:['rice','pond','must','maize','village','rice','veg','flower','banana','rice']};
const SEG=640,hsh=(a,b)=>{let x=Math.imul(a+77,374761393)^Math.imul(b+13,668265263);x=Math.imul(x^x>>>13,1274126177);return((x^x>>>16)>>>0)/4294967296};
export function region(w,s,k){const M=MIX[w.r.id]||MIX.natore,j=Math.floor((s+(k>0?300:0))/SEG),h=k>0?5:0;return M[((j*(k>0?7:3)+h)%M.length+M.length)%M.length]}
export function cropAt(w,s,d,h){const k=d<0?-1:1,R=region(w,s,k),P=PLAN[R][w.sea];let t=h<.6?P[0]:h<.84?P[1]:h<.96?P[2]:'grass';if(t==='water'&&Math.abs(d)<34)t='grass';return[t,h<.2?'#e9f3d8':h>.88?'#fff3dc':'#fff']}
/* things that stand in the fields */
export function*scape(X,a,b,T){const{L,at,gy,card,tree,home,cow,pick,rnd,person,F}=T,w=X.w,sea=w.sea;let n=0;
 const near=s=>K.bridges().some(q=>Math.abs(s-q)<30),tall=(s,d,cell,W,H,c)=>{const o=at(s,d);X.f.M.makeTranslation(o.x,gy(w,s,d),o.z);card(X,0,H*.47,0,W,H,cell,-o.yaw+1.57+rnd(-.35,.35),c||pick(['#fff','#eef7dc','#fff6dc']),0,[0,-1,0,1.4])};
 for(let s=a+3;s<b&&s<K.SMAX-20;s+=5){if(inBig(s)||K.bigs().some(q=>Math.abs(q.s-s)<q.w+95)||near(s)||K.beels().some(q=>Math.abs(s-q.s)<q.w)||w.r.st.some(q=>q[3]==='x'&&Math.abs(q[0]-s)<320))continue;const Z=w.zone(s);
  for(const k of[-1,1]){if(!w.free(s-5,s+5,k))continue;const R=region(w,s,k),e=w.pad(s)+5+elev(s)*1.7,crop=PLAN[R][sea][0];if(Z&&R!=='village')continue;
   if(R==='cane'&&crop==='cane'){for(let i=0;i<3;i++)tall(s+rnd(-2.5,2.5),k*(e+1.5+i*3.4+rnd(1.5)),12,4.6,rnd(2.7,3.5));if(rnd()<.4)tall(s,k*(e+16+rnd(26)),12,6,3.2)}
   else if(crop==='maize'){for(let i=0;i<2;i++)tall(s+rnd(-2.5,2.5),k*(e+1.5+i*3.6),13,3.6,rnd(2,2.6));if(rnd()<.4)tall(s,k*(e+14+rnd(24)),13,5,2.3)}
   else if(crop==='mustard'){for(let i=0;i<3;i++)tall(s+rnd(-2.5,2.5),k*(e+1+i*4),15,4.2,rnd(1,1.35));if(rnd()<.05)for(let i=0;i<4;i++){const q=F(X,s,k*(e+6),gy(w,s,k*(e+6)));q.b(i*1.3-2,0,0,.7,.6,.7,i%2?'#d9a441':'#8a5b34')}}
   else if(crop==='jute'&&rnd()<.9)for(let i=0;i<2;i++)tall(s+rnd(-2.5,2.5),k*(e+1.5+i*3.6),4,3.4,rnd(2.4,3),'#d8f0c0');
   else if(crop==='golden'&&rnd()<.8)tall(s+rnd(-2,2),k*(e+1.2),15,4.4,1.05,'#e8c070');
   if((R==='mango'||R==='litchi')&&(s-a-3)%10===0){tree(X,s,k*(e+4+rnd(1)),'mango',R==='mango'?rnd(6,8.5):rnd(4,5.4));if(rnd()<.8)tree(X,s+4,k*(e+14+rnd(1)),'mango',R==='mango'?rnd(6.5,9):rnd(4.4,5.6));if(rnd()<.45)tree(X,s,k*(e+26+rnd(3)),'mango',7)}
   if(R==='banana'&&(s-a-3)%5===0){tree(X,s,k*(e+2+rnd(1.4)),'banana');if(rnd()<.6)tree(X,s+2,k*(e+7+rnd(1.4)),'banana')}
   if(R==='pond'){if(rnd()<.34)tree(X,s,k*(e+rnd(1,4)),pick(['palm','palm','banana','slim']));if(rnd()<.05){const q=F(X,s,k*(e+12),GY);q.b(0,.7,0,2.6,.1,2.2,'#a87a4a').b(0,.8,-.5,1.7,1.3,1.3,'#c9a86a').g('roof',0,2.1,-.5,2.4,.8,2,'#a5705a',0,0,0,'tin');for(const x of[-1.1,1.1])for(const z of[-.9,.9])q.b(x,-.4,z,.1,1.2,.1,'#6b4628')}}
   if(R==='village'&&rnd()<.24&&w.free(s-12,s+12,k)&&(s-a)%25<5){const d=k*(e+rnd(5,14));home(X,s,d);tree(X,s+7,d+k*5,pick(['mango','rain']));tree(X,s-6,d+k*3,pick(['banana','palm']));if(rnd()<.6)hay(F(X,s+5,d-k*3,gy(w,s,d)))}
   if(R==='veg'&&rnd()<.14){const q=F(X,s,k*(e+5),gy(w,s,k*(e+5)));for(const x of[-3,-1,1,3])for(const z of[0,-3])q.b(x,0,z,.07,1.7,.07,'#8a6a42');q.b(0,1.68,-1.5,6.6,.05,3.6,'#6f9a3e','veg');for(let i=0;i<5;i++)q.g('cyl',-2.5+i*1.2,1.3,-1.4+i%2,.12,.6,.12,'#a9cf6a')}
   if(sea===3&&(R==='rice'||R==='village')&&rnd()<.09)hay(F(X,s,k*(e+rnd(4,18)),GY));if(sea===2&&rnd()<.5){tall(s+rnd(3),k*(e-1.5),14,3.6,rnd(2,2.7),'#fff');if(rnd()<.4)tall(s,k*(e+rnd(3,14)),14,5,2.5,'#fff')}
   if(rnd()<.05&&!Z){const q=F(X,s,k*(e+rnd(3,14)),GY),y=0;person(q,0,y,0,pick(['#e8e2d0','#c33','#2a8a5a','#456a9a']),pick(['#7a5a3a','#456']));q.g('cone',0,1.82,0,.62,.2,.62,'#d8b56a');if(rnd()<.4)person(q,1.8,y,.6,'#d8a040','#5a3a2a')}
   if(sea===4&&rnd()<.03&&!Z){tree(X,s,k*(e+1),'palm',rnd(5,7));const q=F(X,s,k*(e+1.35),gy(w,s,k*(e+1)));q.g('sph',0,4.2,0,.46,.52,.46,'#8a4a2a')}
   if(rnd()<.012&&!Z){const q=F(X,s,k*(e+9),GY);q.b(0,0,0,1.8,2,1.6,'#dfe3e0','wall').b(0,2,0,2.1,.1,1.9,'#a5705a').bar([.9,.4,.6],[2.4,.7,1.6],.22,'#2463ae').b(3.6,-.05,2.6,3.4,.12,.7,'#9fc3cf','water')}}
  if(++n%4===0)yield}}
const hay=b=>{const r=K.rnd(1.5,2.2);b.g('cyl24',0,r*.6,0,r*1.9,r*1.2,r*1.9,'#dcb655',0,0,0,'golden').g('cone',0,r*1.7,0,r*2.15,r*1.15,r*2.15,'#cda544').g('cyl',0,r*2.2,0,.1,.7,.1,'#7a5a32')};
