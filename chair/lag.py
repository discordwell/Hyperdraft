"""how long a small request takes while a bot thinks, and how long each bot step takes. lag.py port game level"""
import sys,time,threading,json,urllib.request as u
P,G,L=sys.argv[1:4]; B=f'http://127.0.0.1:{P}/api/table'
def req(path,body=None):
    r=u.Request(B+path,data=None if body is None else json.dumps(body).encode(),headers={'Content-Type':'application/json'}); return json.load(u.urlopen(r,timeout=60))
pg=req('',{'game':G,'level':L,'seed':5}); mid=pg['id']; lags=[];steps=[];thinking=[False];stop=[False]
def ping():
    while not stop[0]:
        t=time.time(); u.urlopen(f'http://127.0.0.1:{P}/api/table/{mid}/nothing' if False else f'http://127.0.0.1:{P}/api/health',timeout=60).read() if HEALTH else req(f'/{mid}?since=99999')
        lags.append((thinking[0],time.time()-t)); time.sleep(.03)
HEALTH=True
try: u.urlopen(f'http://127.0.0.1:{P}/api/health',timeout=5)
except Exception: HEALTH=False
th=threading.Thread(target=ping,daemon=True); th.start(); import random; rng=random.Random(1)
t0=time.time(); foe=0
while time.time()-t0<60 and not pg['over']:
    if pg['turn']=='foe':
        thinking[0]=True; t=time.time(); n=pg['last']; pg=req(f"/{mid}?since={n}&wait=20"); steps.append((time.time()-t)/max(1,pg['last']-n)); foe+=pg['last']-n
        continue
    thinking[0]=False
    ms=[m for m in pg['moves'] if not m['why_not']]; m=rng.choice(ms); pg=req(f'/{mid}/move',{'move':m['id'],'at':pg['last']})
stop[0]=True
q=lambda v,p: sorted(v)[int((len(v)-1)*p)]*1000 if v else 0
for k in (False,True):
    v=[x for a,x in lags if a==k]; print('thinking' if k else 'idle',len(v),'requests ms p50 %.0f p95 %.0f max %.0f'%(q(v,.5),q(v,.95),q(v,1)))
print(G,L,'bot steps',foe,'s per step p50 %.2f p95 %.2f max %.2f'%(q(steps,.5)/1000,q(steps,.95)/1000,q(steps,1)/1000))
