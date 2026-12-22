# thru.py RUN [stop] : plays a run's matches over HTTP with the hard bot's advice, until phase is one of stop
import json,sys,time,urllib.request as u
H='http://localhost:8271/api'
def ask(p,b=None):
    r=u.Request(H+p,None if b is None else json.dumps(b).encode(),{'Content-Type':'application/json'})
    return json.load(u.urlopen(r,timeout=120))
def match(mid):
    t=time.time(); bot=0; n=0
    while True:
        s=ask(f'/table/{mid}?since=999999')
        if s['over']: return s['over'], n, time.time()-t, bot
        if s['turn']!='you': time.sleep(.1); bot+=.1; continue
        a=ask(f'/advice/{mid}')
        if 'no' in a: print('no',a); return None,n,0,0
        try: ask(f'/table/{mid}/move',{'move':a['move'],'at':s['last']}); n+=1
        except u.HTTPError as e: print(a['move'],e.read()[:200]); time.sleep(.3)
if __name__=='__main__':
    run=sys.argv[1]; stop=sys.argv[2:] or ['over']
    while True:
        p=ask(f'/draft/{run}'); print(p['phase'],p['record'],flush=True)
        if p['phase'] in stop: break
        if p['phase']=='won': ask(f'/draft/{run}/take',{'card':p['spoils']['cards'][0]}); continue
        m=ask(f'/draft/{run}/play',{})['match']; print(m,match(m),flush=True)
