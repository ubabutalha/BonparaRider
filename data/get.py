import json,subprocess,math,time,re,sys
R={'natore':[(24.2945,89.0815),(24.4125,88.9968)],'pabna':[(24.3012,89.0790),(24.2945,89.0808),(24.0064,89.2372)],'kushtia':[(24.3012,89.0790),(24.2945,89.0808),(24.0640,89.0300),(23.9010,89.1200)],
'dhaka':[(24.2945,89.0815),(23.7836,90.3442)],'rajshahi':[(24.2945,89.0815),(24.4095,89.0085),(24.3995,88.9300),(24.3680,88.8300),(24.3650,88.7600),(24.3667,88.6010)],'bogura':[(24.2945,89.0815),(24.4125,88.9968),(24.8480,89.3725)]}
def cu(*a):return subprocess.run(['curl','-s','-m','150','-A','NatoreBikeGame/2.0',*a],capture_output=True,text=True).stdout
K=111320
def ov(q):
  for t in range(14):
    for h in("https://overpass.kumi.systems","https://overpass.private.coffee"):
      try:return json.loads(cu('--data-urlencode','data='+q,h+'/api/interpreter'))
      except Exception:pass
    time.sleep(12)
  return {'elements':[]}
for n in (sys.argv[1:] or R):
  p=';'.join(f'{b},{a}' for a,b in R[n])
  r=json.loads(cu(f'https://router.project-osrm.org/route/v1/driving/{p}?overview=full&geometries=geojson&steps=true'))['routes'][0]
  c=r['geometry']['coordinates'];cx=math.cos(math.radians(24.2));P=[(x*K*cx,y*K) for x,y in c];S=[0]
  for a,b in zip(P,P[1:]):S.append(S[-1]+math.hypot(b[0]-a[0],b[1]-a[1]))
  L=S[-1];refs=[]
  for l in r['legs']:
    for s in l['steps']:
      if s['distance']>300:refs.append((s.get('ref'),s['name'][:20],int(s['distance'])))
  print(n,int(r['distance']),len(c),refs)
  step=max(60,L/900);pts=[];nx=0
  for q,s in zip(c,S):
    if s>=nx:pts.append(q);nx=s+step
  els={};ch=70
  for i in range(0,len(pts),ch):
    ln=','.join(f'{y:.5f},{x:.5f}' for x,y in pts[i:i+ch+1])
    w=90 if L<30000 else 80
    q=f'''[out:json][timeout:80];(nwr(around:{w},{ln})[name][~"^(amenity|tourism|historic|leisure|building|man_made|power|railway)$"~"^(fuel|place_of_worship|college|university|hospital|marketplace|bus_station|police|fire_station|school|townhall|monument|memorial|museum|stadium|mosque|station|works|hotel|restaurant|plant|park|prison|courthouse|cinema|bank)$"];nwr(around:{w},{ln})[name][highway=bus_stop];node(around:900,{ln})[place~"town|village|suburb|city|hamlet"][name];way(around:25,{ln})[bridge][highway~"trunk|primary|motorway"];way(around:60,{ln})[waterway~"river|canal"][name];way(around:30,{ln})[junction=roundabout];way(around:40,{ln})[railway=rail];);out center tags;'''
    for e in ov(q)['elements']:els[(e['type'],e['id'])]=e
  o=[]
  for e in els.values():
    z=e.get('center',e)
    if 'lat' not in z:continue
    x,y=z['lon']*K*cx,z['lat']*K;b=(1e9,)
    for k,((ax,ay),(bx,by)) in enumerate(zip(P,P[1:])):
      l=math.hypot(bx-ax,by-ay) or 1e-9;t=max(0,min(1,((x-ax)*(bx-ax)+(y-ay)*(by-ay))/l/l));d=math.hypot(x-ax-t*(bx-ax),y-ay-t*(by-ay))
      if d<b[0]:b=(d,S[k]+t*l,'R' if (bx-ax)*(y-ay)-(by-ay)*(x-ax)<0 else 'L')
    o.append([int(b[1]),b[2],int(b[0]),e['tags']])
  o.sort(key=lambda a:a[0]);json.dump(dict(dist=r['distance'],c=c,poi=o),open('osm/'+n+'.json','w'),ensure_ascii=False);print('  poi',len(o),flush=True)
