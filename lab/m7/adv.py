"""adv.py <match> [stop]: the policy plays your side through the server; with "stop" it stands still before a move after which the match is won."""
import json,sys,time,urllib.request as U
B='http://127.0.0.1:5195'
def api(p,b=None):
    r=U.Request(B+p,data=None if b is None else json.dumps(b).encode(),headers={'content-type':'application/json'}); return json.load(U.urlopen(r,timeout=120))
m=sys.argv[1]; stop='stop' in sys.argv; last=None
for k in range(600):
    p=api(f'/api/table/{m}?since=999999&wait=20')
    if p.get('over'): print('over',p['over']); break
    if p['turn']!='you': continue
    a=U.Request(B+f'/api/bot/{m}',data=b'',method='POST'); a=json.load(U.urlopen(a,timeout=200)); have={x['id']:x for x in p['moves']}; kinds={x['kind'] for x in p['moves']}
    say=lambda i: {'id':i,'label':have[i]['label']}
    placed={i[5:] for i in have if i.startswith('home:')}; guards={i[8:] for i in have if i.startswith('unguard:')}
    if a['kind']=='main' and a['does']=='pass': a=say('go:combat' if 'go:combat' in have else 'go:end')
    elif a['kind']=='attack':
        w=[c for c in (x if isinstance(x,str) else x[0] for x in a['attackers']) if c not in placed]
        a=say('send:'+w[0]) if w else say('go:attack')
    elif a['kind']=='block':
        w=[b for b in a['blocks'] if b[0] not in guards]
        a=say('guard:%s>%s'%tuple(w[0])) if w else say('go:block' if 'go:block' in have else 'pass')
    elif a['id'] not in have: print('NOT OFFERED',a,list(have)[:12]); a=say(next(iter(have)))
    if stop:
        v=api(f'/api/table/{m}/preview',{'move':a['id'],'at':p['last']})
        w=json.dumps(v); f=((v.get('board') or {}).get('foe') or {}).get('life')
        if v.get('ok') and isinstance(f,int) and f<=0: print('WON BY',a,p['last']); break
        if k==0: print(list(v.keys()), w[:300])
    r=api(f'/api/table/{m}/move',{'move':a['id'],'at':p['last']})
    b=r.get('steps') or []
    print(k,a['label'],'' if not r.get('refused') else 'REFUSED '+str(r['refused']),flush=True)
