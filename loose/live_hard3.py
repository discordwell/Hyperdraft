import json,time,urllib.request as u,sys,concurrent.futures as f
B='https://hyperdraft.discordwell.com/api/table'
def call(path='',body=None):
    r=u.Request(B+path,data=json.dumps(body).encode() if body is not None else None,headers={'Content-Type':'application/json','User-Agent':'Mozilla/5.0'})
    return json.load(u.urlopen(r,timeout=60))
def play(g):
    m=call('',{'game':g.rstrip('2'),'level':'hard','seed':4242+len(g)}); i=m['id']; waits=[]; n=0; t0=time.time()
    while time.time()-t0<50 and n<40:
        p=call(f'/{i}'); t=time.time()
        while p['turn']!='you' and not p['over'] and time.time()-t<40: time.sleep(.15); p=call(f'/{i}')
        if n: waits.append(time.time()-t)
        if p['over']: break
        ms=[x for x in p['moves'] if not x.get('why_not')]
        x=next((x for x in ms if x['kind'] in('attack','fire','send','launch','play','build','cast')),None) if n%3 else None
        x=x or next((x for x in ms if any(k in x['kind'] for k in('end','pass','done','keep'))),ms[-1])
        try: call(f'/{i}/move',{'move':x['id'],'at':p['last']})
        except Exception as e: return g,'error',str(e)[:90],n
        n+=1
    w=sorted(waits); return g,'moves',n,'median',round(w[len(w)//2],1) if w else None,'slowest',round(w[-1],1) if w else None,'over',bool(p['over'])
with f.ThreadPoolExecutor(4) as ex:
    for r in ex.map(play,['hearthstone','hearthstone2','kindling','cats']): print(*r)
