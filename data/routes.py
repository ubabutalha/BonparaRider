import json,math,re
D='osm/';K=111320;CX=math.cos(math.radians(24.2));LEN=20500
load=lambda n:json.load(open(D+n+'.json'))
xy=lambda c:[(x*K*CX,y*K) for x,y in c]
def cum(P):
  S=[0]
  for a,b in zip(P,P[1:]):S.append(S[-1]+math.hypot(b[0]-a[0],b[1]-a[1]))
  return S
pb=load('pabna');PB=xy(pb['c']);SB=cum(PB)
# stop: (raw km, name, short, kind, half length)   kinds: b bazar, t town, r roundabout, T terminal, x interchange, o small
NT=[(.46,'বনপাড়া বাইপাস','বনপাড়া','r'),(4.42,'কারবালা','কারবালা','o'),(5.66,'আহমেদপুর বাজার','আহমেদপুর','b'),(9.44,'হয়বতপুর বাজার','হয়বতপুর','b'),(13.57,'দত্তপাড়া বাজার','দত্তপাড়া','b'),(15.91,'নাটোর বাস টার্মিনাল','হরিশপুর','T'),(16.22,'বড় হরিশপুর বাইপাস','হরিশপুর','r')]
NL=[(1.8,'L','fire','ফায়ার সার্ভিস ও সিভিল ডিফেন্স'),(2.8,'R','kiln',''),(6.45,'','bridge','বড়াল নদী'),(10.3,'R','kiln',''),(13.29,'','bridge','নারদ নদ'),(13.0,'L','college','দত্তপাড়া মডেল ডিগ্রী কলেজ'),(13.75,'R','office','বিসিক শিল্পনগরী, নাটোর'),(14.94,'R','jail','নাটোর জেলা কারাগার'),(14.98,'L','police','নাটোর পুলিশ লাইন'),(15.76,'L','college','নাটোর পলিটেকনিক ইনস্টিটিউট')]
PS=[(.32,'বনপাড়া বাইপাস','বনপাড়া','r'),(1.27,'বনপাড়া বাজার','বনপাড়া','t'),(3.5,'গুনাইহাটি বাজার','গুনাইহাটি','o'),(6.7,'কদিমচিলান','কদিমচিলান','b'),(9.6,'ধানাইদহ বাজার','ধানাইদহ','b'),(12.9,'গড়মাটি বাজার','গড়মাটি','b'),(17.0,'রাজাপুর বাজার','রাজাপুর','b'),(20.0,'মুলাডুলি বাজার','মুলাডুলি','b'),(23.75,'দাশুড়িয়া মোড়','দাশুড়িয়া','r')]
PL=[(2.3,'L','police','বনপাড়া হাইওয়ে থানা'),(4.5,'L','mill','অটো রাইস মিল'),(8.7,'L','college','রাজাপুর ডিগ্রী কলেজ'),(9.2,'','bridge','খলিশাডাঙ্গা নদী'),(11.3,'L','mill','অটো রাইস মিল'),(15.2,'R','mill','অটো রাইস মিল')]
R={
'natore':dict(n='নাটোর',end='মাদ্রাসা মোড়',f='natore',pre=1,to=17.40,stops=NT+[(17.38,'মাদ্রাসা মোড়','নাটোর','r')],lm=NL+[(17.13,'R','hotel','পচুর হোটেল')],mon={'মাদ্রাসা মোড়':'স্বাধীনতা চত্বর, নাটোর'}),
'pabna':dict(n='পাবনা',end='পাবনা শহর',f='pabna',to=42.44,stops=PS+[(28.2,'কালিকাপুর','কালিকাপুর','b'),(30.5,'আটমাইল','আটমাইল','b'),(34.0,'টেবুনিয়া বাজার','টেবুনিয়া','b'),(38.95,'গাছপাড়া বাজার','গাছপাড়া','b'),(41.6,'কলেজ গেট','এডওয়ার্ড কলেজ','b'),(42.42,'পাবনা শহর','পাবনা','t')],lm=PL+[(41.75,'R','college','সরকারি এডওয়ার্ড কলেজ, পাবনা'),(42.12,'','bridge','ইছামতি নদী'),(32.0,'L','kiln','')]),
'kushtia':dict(n='কুষ্টিয়া',end='মজমপুর গেট',f='kushtia',to=60.25,stops=PS+[(30.6,'নতুনহাট গোলচত্বর','নতুনহাট','r'),(32.6,'রূপপুর মোড়','রূপপুর','b'),(41.1,'বারোমাইল','বারোমাইল','b'),(47.4,'বাহালবাড়িয়া বাজার','বাহালবাড়িয়া','b'),(51.8,'রানাখড়িয়া বাজার','রানাখড়িয়া','b'),(55.7,'ত্রিমোহনী','ত্রিমোহনী','b'),(58.9,'মঙ্গলবাড়িয়া বাজার','মঙ্গলবাড়িয়া','b'),(60.15,'মজমপুর গেট','কুষ্টিয়া','r')],lm=PL+[(33.6,'L','nuclear','রূপপুর পারমাণবিক বিদ্যুৎকেন্দ্র'),(35.9,'R','bigbridge','লালন শাহ সেতু','হার্ডিঞ্জ ব্রিজ',1000),(59.7,'L','fuel','ফিলিং স্টেশন')]),
'dhaka':dict(n='ঢাকা',end='গাবতলী',f='dhaka',pre=1,to=185.75,dual=52.0,stops=[(.46,'বনপাড়া বাইপাস','বনপাড়া','r'),(8.35,'বড়াইগ্রাম থানার মোড়','বড়াইগ্রাম','b'),(18.2,'নয়াবাজার বিশ্বরোড','নয়াবাজার','b'),(23.5,'কাছিকাটা','কাছিকাটা','b'),(33.4,'মহিষলুটি','মহিষলুটি','b'),(38.5,'দবিরগঞ্জ বাজার','দবিরগঞ্জ','b'),(53.6,'হাটিকুমরুল ইন্টারচেঞ্জ','হাটিকুমরুল','x'),(68.3,'কড্ডার মোড়','কড্ডা','b'),(70.7,'সয়দাবাদ','সয়দাবাদ','b'),(94.6,'এলেঙ্গা','এলেঙ্গা','b'),(106.1,'টাঙ্গাইল বাইপাস','টাঙ্গাইল','b'),(121.0,'পাকুল্লা','পাকুল্লা','b'),(129.7,'মির্জাপুর বাইপাস','মির্জাপুর','b'),(142.5,'কালিয়াকৈর','কালিয়াকৈর','b'),(147.3,'চন্দ্রা মোড়','চন্দ্রা','b'),(153.8,'জিরানী বাজার','জিরানী','b'),(160.2,'বাইপাইল','বাইপাইল','t'),(163.4,'নবীনগর','নবীনগর','b'),(171.6,'সাভার বাজার','সাভার','t'),(178.2,'হেমায়েতপুর','হেমায়েতপুর','t'),(184.2,'আমিনবাজার','আমিনবাজার','b'),(185.7,'গাবতলী বাস টার্মিনাল','গাবতলী','T')],
 lm=[(25.7,'','bridge','চলনবিল'),(28,'','beel','চলনবিল',900),(58.3,'','bridge','ফুলজোড় নদী'),(77.0,'L','bigbridge','যমুনা সেতু','যমুনা রেল সেতু',1500),(81.7,'L','station','ইব্রাহিমাবাদ রেলস্টেশন'),(95.9,'R','power','বিদ্যুৎ কেন্দ্র'),(110.4,'','bridge','লৌহজং নদী'),(138.1,'L','college','মির্জাপুর ক্যাডেট কলেজ'),(158.8,'R','factory','ঢাকা ইপিজেড'),(157.0,'L','factory','পোশাক কারখানা'),(163.15,'R','smriti','জাতীয় স্মৃতিসৌধ'),(167.4,'R','gate','জাহাঙ্গীরনগর বিশ্ববিদ্যালয়'),(174.9,'','bridge','বংশী নদী'),(185.05,'','bridge','তুরাগ নদ')]),
'rajshahi':dict(n='রাজশাহী',end='কামারুজ্জামান চত্বর',f='rajshahi',pre=1,to=73.22,stops=[(a+(.13 if a>14 else 0),*z) for a,*z in NT if a!=4.42]+[(17.52,'মাদ্রাসা মোড়','নাটোর','r'),(18.55,'নাটোর শহর','নাটোর','t'),(21.95,'বনবেলঘরিয়া বাইপাস','বনবেলঘরিয়া','r'),(23.65,'একডালা বাজার','একডালা','b'),(26.2,'চাঁদপুর বাজার','চাঁদপুর','b'),(33.7,'ঝলমলিয়া বাজার','ঝলমলিয়া','b'),(35.9,'পুঠিয়া','পুঠিয়া','b'),(44.6,'বিড়ালদহ','বিড়ালদহ','b'),(54.8,'বানেশ্বর বাজার','বানেশ্বর','t'),(57.8,'বেলপুকুরিয়া বাইপাস','বেলপুকুরিয়া','r'),(71.3,'ভদ্রা মোড়','ভদ্রা','r'),(72.6,'রাজশাহী বাস টার্মিনাল','রাজশাহী','T'),(73.2,'কামারুজ্জামান চত্বর','রাজশাহী','r')],
 lm=[x for x in NL if x[2] in('bridge','jail','police','fire')]+[(17.25,'R','hotel','পচুর হোটেল'),(18.33,'L','minar','নাটোর কেন্দ্রীয় শহীদ মিনার'),(20.1,'L','college','নবাব সিরাজ-উদ্-দৌলা সরকারি কলেজ'),(20.7,'R','station','নাটোর রেলওয়ে স্টেশন'),(22.9,'R','factory','শিল্প কারখানা, একডালা'),(34.6,'','bridge','মুসা খাঁ নদী'),(36.6,'L','rajbari','পুঠিয়া রাজবাড়ি'),(37.4,'L','mandir','পুঠিয়া শিব মন্দির'),(44.75,'R','mazar','বিড়ালদহ মাজার শরীফ'),(62.5,'R','fuel','ফিলিং স্টেশন'),(70.0,'L','gate','রাজশাহী বিশ্ববিদ্যালয়'),(72.75,'R','station','রাজশাহী রেলওয়ে স্টেশন')],mon={'মাদ্রাসা মোড়':'স্বাধীনতা চত্বর, নাটোর','ভদ্রা মোড়':'স্মৃতি অম্লান'}),
'bogura':dict(n='বগুড়া',end='সাতমাথা',f='bogura',pre=1,to=84.22,stops=[x for x in NT if x[0]!=4.42]+[(17.38,'মাদ্রাসা মোড়','নাটোর','r'),(20.9,'দিঘাপতিয়া','দিঘাপতিয়া','b'),(28.2,'শেরকোল বন্দর','শেরকোল','b'),(36.95,'সিংড়া বাসস্ট্যান্ড','সিংড়া','t'),(43.2,'চৌগ্রাম','চৌগ্রাম','b'),(45.2,'জামতলি বাজার','জামতলি','b'),(51.1,'রনবাঘা বাজার','রনবাঘা','b'),(57.4,'নন্দীগ্রাম','নন্দীগ্রাম','t'),(66.6,'জামাদার পুকুর','জামাদার পুকুর','b'),(74.6,'বীরগ্রাম','বীরগ্রাম','b'),(78.8,'রানীরহাট','রানীরহাট','b'),(80.35,'শাকপালা','শাকপালা','b'),(82.0,'ফুলতলা বাজার','ফুলতলা','t'),(84.2,'সাতমাথা','বগুড়া','r')],
 lm=[x for x in NL if x[2] in('bridge','jail','police','fire')]+[(17.13,'R','hotel','পচুর হোটেল'),(18.8,'L','office','জেলা ও দায়রা জজ আদালত, নাটোর'),(21.2,'L','rajbari','উত্তরা গণভবন, দিঘাপতিয়া'),(34.3,'','bridge','গুমানী নদী'),(36.4,'','bridge','আত্রাই নদী'),(40.2,'','beel','চলনবিল',800),(57.5,'R','college','নন্দীগ্রাম কলেজ'),(71.1,'R','smriti2','বাবুরপুকুর বধ্যভূমি'),(74.3,'L','power','বগুড়া বিদ্যুৎ কেন্দ্র'),(74.4,'R','fire','ফায়ার সার্ভিস ও সিভিল ডিফেন্স')],mon={'মাদ্রাসা মোড়':'স্বাধীনতা চত্বর, নাটোর','সাতমাথা':'বীরশ্রেষ্ঠ চত্বর'}),
}
def bang(n):
  m=[re.sub(r'\s+',' ',x).strip(' .-') for x in re.findall(r'[\u0980-\u09FF][\u0980-\u09FF\s\.\-,]*',n or '')]
  m=[x for x in m if len(x)>=8];return max(m,key=len) if m else None
def typ(t):
  a=t.get('amenity') or '';b=t.get('building') or '';n=(t.get('name') or '')+(t.get('name:en') or '');l=n.lower()
  if 'masjid' in l or 'mosque' in l or 'mosjid' in l or 'মসজিদ' in n or b=='mosque':return 'mosque','জামে মসজিদ'
  if 'mondir' in l or 'mandir' in l or 'temple' in l or 'মন্দির' in n:return 'mandir','মন্দির'
  if 'eidgah' in l or 'eid gah' in l or 'ঈদগাহ' in n:return 'eidgah','কেন্দ্রীয় ঈদগাহ'
  if 'madras' in l or 'মাদ্রাসা' in n:return 'school','মাদ্রাসা'
  if a=='school':return 'school','সরকারি প্রাথমিক বিদ্যালয়' if 'primary' in l else 'উচ্চ বিদ্যালয়'
  if a in('college','university'):return ('school','উচ্চ বিদ্যালয়') if 'school' in l else ('college','কলেজ')
  if a in('hospital','clinic'):return 'hospital','হাসপাতাল'
  if a=='fuel':return 'fuel','ফিলিং স্টেশন'
  if a=='police':return 'police','থানা'
  if a=='fire_station':return 'fire','ফায়ার সার্ভিস ও সিভিল ডিফেন্স'
out={}
for key,r in R.items():
  d=load(r['f']);P=xy(d['c']);S=cum(P);poi=d['poi']
  # drop out-and-back spurs
  keep=[];i=0
  while i<len(P):
    keep.append(i);j2=None
    for j in range(i+1,len(P)):
      if S[j]-S[i]>4500:break
      if S[j]-S[i]>90 and math.hypot(P[j][0]-P[i][0],P[j][1]-P[i][1])<14:j2=j
    i=(j2 or i)+1
  Q=[P[k] for k in keep];raw=[S[k] for k in keep]
  off=0
  if r.get('pre'):   # begin at the real bazar, just south of the bypass
    a=[(p,s) for p,s in zip(PB,SB) if 830<s<1330][::-1]
    Q=[p for p,_ in a]+Q;raw=[-(s-800) for _,s in a]+raw
  C=cum(Q)
  def rs(km):
    m=km*1000
    for k in range(len(raw)-1):
      if raw[k+1]>=m:return C[k]+(m-raw[k])/max(1,raw[k+1]-raw[k])*(C[k+1]-C[k])
    return C[-1]
  end=rs(r['to']);f=LEN/end
  st=[[rs(a),*z] for a,*z in r['stops']]
  if r.get('pre'):st=[[0,'বনপাড়া বাজার','বনপাড়া','t']]+st
  lm=[[rs(l[0]),*l[1:]] for l in r['lm']]
  hw=lambda k:{'b':150,'t':230,'r':90,'T':170,'x':320,'o':80}[k]
  # knots = stops + big structures, pushed apart until they fit
  kn=[[s[0],s[0]*f,hw(s[3]),s[1],s] for s in st]
  for l in lm:
    if l[2]=='bigbridge':kn.append([l[0],l[0]*f,l[5]/2+120,l[3],l])
    elif l[2]=='beel':kn.append([l[0],l[0]*f,l[4]/2,'',l])
    elif l[2]=='bridge':kn.append([l[0],l[0]*f,70,'',l])
    elif l[2] in('jail','nuclear','smriti','power','hotel','rajbari'):kn.append([l[0],l[0]*f,75,'',l])
  kn.sort(key=lambda k:k[0]);kn[0][1]=0 if r.get('pre') else max(260,kn[0][1]);kn[-1][1]=LEN-(60 if kn[-1][2]==90 else 110)
  tot=sum(a[2]+b[2] for a,b in zip(kn,kn[1:]));scale=min(1,(LEN-900)/tot)
  for _ in range(4000):
    for a,b in zip(kn,kn[1:]):
      need=(a[2]+b[2])*scale+30*scale;g=b[1]-a[1]
      if g<need:
        e=(need-g)/2
        if a is kn[0]:b[1]+=2*e
        elif b is kn[-1]:a[1]-=2*e
        else:a[1]-=e;b[1]+=e
  bad=[(a[3],b[3],round(b[1]-a[1])) for a,b in zip(kn,kn[1:]) if b[1]-a[1]<100]
  K2=[(0,0)]+[(k[0],k[1]) for k in kn if k[0]>0]+([(end,LEN)] if kn[-1][0]<end-1 else []);
  if K2[-1][1]<LEN:K2.append((K2[-1][0]+80,LEN))
  def g(x):
    for (a,b),(c,e) in zip(K2,K2[1:]):
      if x<=c:return b+(x-a)/max(1e-6,c-a)*(e-b)
    return LEN
  def inv(y):
    for (a,b),(c,e) in zip(K2,K2[1:]):
      if y<=e:return a+(y-b)/max(1e-6,e-b)*(c-a)
    return K2[-1][0]
  def pos(s):
    s=max(0,min(C[-1]-1,s));lo,hi=0,len(C)-1
    while hi-lo>1:
      m=(lo+hi)//2
      if C[m]<=s:lo=m
      else:hi=m
    t=(s-C[lo])/((C[hi]-C[lo]) or 1);return Q[lo][0]+t*(Q[hi][0]-Q[lo][0]),Q[lo][1]+t*(Q[hi][1]-Q[lo][1])
  step=10;N=(LEN+200+700)//step;H=[];last=None
  for k in range(N):
    y=min(max(-200+k*step,10),LEN);x=inv(y);w=max(70,min(500,40/f));a,b=pos(x-w),pos(x+w);h=math.atan2(b[0]-a[0],b[1]-a[1])
    if last is not None:
      while h-last>math.pi:h-=2*math.pi
      while h-last<-math.pi:h+=2*math.pi
    last=h;H.append(h)
  def sm(H,sg):
    W=[math.exp(-(j*step/sg)**2/2) for j in range(-14,15)];return [sum(w*H[max(0,min(N-1,k+j-14))] for j,w in enumerate(W))/sum(W) for k in range(N)]
  H=sm(H,35);cap=step/190
  for _ in range(4000):   # relax bends to a rideable radius
    ch=0
    for k in range(N-1):
      q=H[k+1]-H[k]
      if abs(q)>cap:e=(abs(q)-cap)/2*(1 if q>0 else -1);H[k]+=e;H[k+1]-=e;ch=1
    if not ch:break
  H=sm(H,14)
  # keep bridges straight
  short=lambda s:min(((abs(x[1]-s),x[4][2]) for x in kn if len(x[4][3])==1),default=(0,''))[1]
  L=[];used=[]
  for k in kn:
    if k[4][3] in ('r','T','x'):used+=[(k[1],'L',{'r':75,'T':100,'x':330}[k[4][3]]),(k[1],'R',{'r':75,'T':100,'x':330}[k[4][3]])]
  W={'bridge':60,'bigbridge':0,'beel':0,'jail':60,'nuclear':90,'hotel':34,'station':34,'smriti':60,'power':50,'rajbari':45,'factory':45,'kiln':45,'mill':28}
  for l in sorted(lm,key=lambda l:l[2] not in('bridge','bigbridge','beel')):
    s=g(l[0]);w=W.get(l[2],26);t=[round(s),l[1],l[2],l[3]]+list(l[4:]);
    if l[2]=='bigbridge':w=l[5]/2+60
    if l[2]=='beel':L.append(t);continue
    for sd in ('LR' if l[2] in('bridge','bigbridge') else l[1]):
      if l[2] not in('bridge','bigbridge'):
        for _ in range(60):
          c=[u for u in used if u[1]==sd and abs(u[0]-s)<u[2]+w]
          if not c:break
          s+=12 if s>=c[0][0] else -12
      used.append((s,sd,w))
    t[0]=round(s)
    if s<LEN-60:L.append(t)
  cnt={}
  for a,side,q,t in poi:
    ty=typ(t)
    if not ty or q>130:continue
    k0=a/1000
    if k0>r['to']:continue
    s=g(rs(k0));n=bang(t.get('name:bn') or t.get('name')) or short(s)+' '+ty[1]
    if ty[0]=='mosque' and 'মসজিদ' not in n:n=short(s)+' জামে মসজিদ'
    if len(n)>42 or s<40 or s>LEN-50:continue
    w={'mosque':16,'fuel':18,'school':19,'college':21,'hospital':14}.get(ty[0],16)
    if any(u[1]==side and abs(u[0]-s)<u[2]+w+3 for u in used):continue
    if any(x[2]==ty[0] and abs(x[0]-s)<{'mosque':230,'fuel':420,'hospital':420}.get(ty[0],260) for x in L) or any(x[3]==n and abs(x[0]-s)<3000 for x in L):continue
    used.append((s,side,w));L.append([round(s),side,ty[0],n])
  L.sort(key=lambda l:l[0])
  stp=[[round(k[1]),k[4][1],k[4][2],k[4][3]] for k in kn if len(k[4][3])==1]
  # map outline, normalised lon/lat
  mp=[[round(p[0]/K/CX,5),round(p[1]/K,5)] for p in (pos(end*i/600) for i in range(601))]
  o=dict(id=key,n=r['n'],end=r['end'],km=round(end/1000,1),st=stp,lm=L,h=[round((b-a)*1e4) for a,b in zip(H,H[1:])],h0=round(H[0]*1e4),mp=mp,kn=[[round(b),round(a/1000,2)] for a,b in K2],mon=r.get('mon',{}))
  if r.get('dual'):o['dual']=round(g(rs(r['dual'])))
  out[key]=o
  print(key,'km',o['km'],'stops',len(stp),'lm',len(L),'scale',round(scale,2),'maxcurv 1/',round(step/max(abs(b-a) for a,b in zip(H,H[1:]))),'tight',bad);print('  ',[(s[1],s[0]) for s in stp])
order=['natore','pabna','kushtia','rajshahi','bogura','dhaka']
open('../game/routes.js','w').write('export const ROUTES='+json.dumps([out[k] for k in order],ensure_ascii=False,separators=(',',':'))+';')
print({t:sum(l[2]==t for o in out.values() for l in o['lm']) for t in {l[2] for o in out.values() for l in o['lm']}})
