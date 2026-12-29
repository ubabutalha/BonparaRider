import json,math
K=.912
def dp(P,e):
  if len(P)<3:return P
  st=[(0,len(P)-1)];keep={0,len(P)-1}
  while st:
    a,b=st.pop();ax,ay=P[a];bx,by=P[b];dx,dy=(bx-ax)*K,by-ay;L=math.hypot(dx,dy) or 1e-12;m=0;mi=-1
    for i in range(a+1,b):
      x,y=(P[i][0]-ax)*K,P[i][1]-ay
      d=abs(x*dy-y*dx)/L if L>1e-9 else math.hypot(x,y)
      if d>m:m=d;mi=i
    if m>e:keep.add(mi);st+=[(a,mi),(mi,b)]
  return [P[i] for i in sorted(keep)]
def enc(P):
  o=[];px=py=0
  for x,y in P:X,Y=round((x-88)*5000),round((y-23)*5000);o+=[X-px,Y-py];px,py=X,Y
  return o
def join(W):
  W=[list(w) for w in W if len(w)>1];ends={}
  k=lambda p:(round(p[0],6),round(p[1],6));out=[];used=[0]*len(W)
  for i,w in enumerate(W):
    for p in(w[0],w[-1]):ends.setdefault(k(p),[]).append(i)
  for i in range(len(W)):
    if used[i]:continue
    used[i]=1;c=W[i]
    for side in(1,0):
      while 1:
        p=c[-1] if side else c[0];n=[j for j in ends.get(k(p),[]) if not used[j]]
        if not n:break
        j=n[0];used[j]=1;w=W[j]
        if side:c=c+(w[1:] if k(w[0])==k(p) else w[::-1][1:])
        else:c=(w[:-1] if k(w[-1])==k(p) else w[::-1][:-1])+c
    out.append(c)
  return out
g=lambda e:[(p['lon'],p['lat']) for p in e.get('geometry',[]) if p]
L=lambda n:json.load(open('m_'+n+'.json'))
ln=lambda P:sum(math.hypot((a[0]-b[0])*K,a[1]-b[1]) for a,b in zip(P,P[1:]))
o={}
rd=L('roads');o['t']=[enc(dp(c,.0011)) for c in join([g(e) for e in rd if e['tags']['highway']!='primary']) if ln(c)>.006]
o['p']=[enc(dp(c,.0014)) for c in join([g(e) for e in rd if e['tags']['highway']=='primary']) if ln(c)>.01]
o['r']=[enc(dp(c,.0014)) for c in join([g(e) for e in L('rail')]) if ln(c)>.03]
rv={}
for e in L('rivers'):rv.setdefault(e['tags'].get('name:bn') or e['tags'].get('name') or '',[]).append(g(e))
o['v']=[]
for n,W in rv.items():
  c=[x for x in join(W) if ln(x)>.05];c.sort(key=ln,reverse=True)
  for i,x in enumerate(c):o['v'].append([n if i==0 and n and '\u0980'<=n[0]<='\u09ff' else '',enc(dp(x,.0016))])
W=[]
for e in L('water'):
  if e['type']=='way':W.append(g(e))
  else:
    for r in join([[(p['lon'],p['lat']) for p in m['geometry'] if p] for m in e['members'] if m.get('geometry') and m['role']!='inner']):W.append(r)
def area(P):return abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(P,P[1:]+P[:1])))/2
o['w']=[enc(dp(p,.0013)) for p in W if len(p)>3 and area(p)>6e-6]
o['d']=[enc(dp(c,.002)) for c in join([g(e) for e in L('dist') if e['type']=='way']) if ln(c)>.02]
pl={e['id']:e for e in L('places') if 'lat' in e};pt={e['id']:e['tags'] for e in L('places') if 'tags' in e}
o['c']=[]
for i,e in pl.items():
  t=e.get('tags') or pt.get(i,{});n=t.get('name:bn') or t.get('name','')
  if n and '\u0980'<=n[0]<='\u09ff':o['c'].append([n,t.get('name:en') or n,round((e['lon']-88)*5000),round((e['lat']-23)*5000),1 if t['place']=='city' else 0])
s=json.dumps(o,ensure_ascii=False,separators=(',',':'));open('../game/mapgeo.js','w').write('export const GEO='+s+';')
print({k:len(v) for k,v in o.items()},len(s)//1024,'KB',[c[0] for c in o['c'] if c[4]],[v[0] for v in o['v'] if v[0]][:40])
