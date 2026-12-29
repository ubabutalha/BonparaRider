import json,math
c=json.load(open('route.json'))['routes'][0]['geometry']['coordinates']
K=111320;cx=math.cos(math.radians(24.35))
P=[((x-c[0][0])*K*cx,(y-c[0][1])*K) for x,y in c]
S=[0]
for a,b in zip(P,P[1:]):S.append(S[-1]+math.hypot(b[0]-a[0],b[1]-a[1]))
mx,my=(88.9967619-c[0][0])*K*cx,(24.4125106-c[0][1])*K
i=min(range(len(P)),key=lambda i:math.hypot(P[i][0]-mx,P[i][1]-my));print('madrasa mor real s',S[i])
def pos(s):
    s=max(0,min(S[-1]-1,s))
    for k in range(len(S)-1):
        if S[k+1]>=s:
            t=(s-S[k])/((S[k+1]-S[k])or 1);return P[k][0]+t*(P[k+1][0]-P[k][0]),P[k][1]+t*(P[k+1][1]-P[k][1])
kn=[(0,0),(465,330),(1804,640),(4465,950),(5662,1330),(6449,1560),(9442,2080),(12728,2600),(13292,2715),(13565,2800),(14950,3120),(15910,3420),(16223,3600),(17400,3930),(17600,4030)]
def real(g):
    for (a,b),(c_,d) in zip(kn,kn[1:]):
        if g<=d:return a+(g-b)/(d-b)*(c_-a)
    return 17600
st=2;N=(4700+200)//st;H=[];last=None
for k in range(N):
    g=min(max(-200+k*st,0),4000);r=real(g);a=pos(max(0,r-90));b=pos(r+90)
    h=math.atan2(b[0]-a[0],b[1]-a[1])
    if last is not None:
        while h-last>math.pi:h-=2*math.pi
        while h-last<-math.pi:h+=2*math.pi
    last=h;H.append(h)
sg=22;W=[math.exp(-(j*st/sg)**2/2) for j in range(-40,41)]
H2=[sum(w*H[max(0,min(N-1,k+j-40))] for j,w in enumerate(W))/sum(W) for k in range(N)]
cu=[(H2[k+1]-H2[k])/st for k in range(N-1)]
print('min radius',1/max(map(abs,cu)),'at',max(range(N-1),key=lambda k:abs(cu[k]))*st-200)
cap=1/170;h=H2[0];O=[h]
for q in cu:h+=max(-cap,min(cap,q))*st;O.append(h)
for g in range(0,4100,200):print(g,round(math.degrees(O[(g+200)//2])),end=' | ')
open('../game/track.js','w').write('export const H0=%s;'%json.dumps([round(x*1e4) for x in O]).replace(' ',''))
