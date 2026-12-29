import json,subprocess,time,math
B="23.62,88.42,25.02,90.62"
def ov(q):
  for t in range(16):
    for h in("https://overpass.kumi.systems","https://overpass.private.coffee"):
      try:return json.loads(subprocess.run(['curl','-s','-m','170','-A','NatoreBikeGame/3.0','--data-urlencode','data=[out:json][timeout:160];'+q,h+'/api/interpreter'],capture_output=True,text=True).stdout)['elements']
      except Exception:pass
    time.sleep(10)
  print('FAIL',q[:60]);return []
Q={'roads':f'way[highway~"^(motorway|trunk|primary)$"]({B});out geom tags;','rail':f'way[railway=rail][!service]({B});out geom;','rivers':f'way[waterway=river]({B});out geom tags;','places':f'node[place~"^(city|town)$"]({B});out tags;node[place~"^(city|town)$"]({B});out skel;','dist':f'relation[boundary=administrative][admin_level=5]({B});way(r);out geom;','water':f'(relation[natural=water][water=river]({B});way[natural=water][water=river]({B}););out geom;'}
for k,q in Q.items():
  e=ov(q);json.dump(e,open('m_'+k+'.json','w'));print(k,len(e),flush=True)
