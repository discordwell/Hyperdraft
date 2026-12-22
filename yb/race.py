"""Does `last` ever move on by itself while the table says it is your turn?"""
import json, random, sys, time, urllib.request
B='http://127.0.0.1:8251/api/table'
def ask(path, body=None):
    r=urllib.request.Request(B+path, data=None if body is None else json.dumps(body).encode(), headers={'Content-Type':'application/json'})
    return json.load(urllib.request.urlopen(r))
bad=0; moves=0
for seed in range(int(sys.argv[1]), int(sys.argv[2])):
    p=ask('', {'game':'yugioh','level':'regular','seed':seed}); i=p['id']; r=random.Random(seed)
    for _ in range(60):
        while True:
            s=ask(f'/{i}?since=999999')
            if s['over'] or s['turn']=='you': break
            time.sleep(.01)
        if s['over']: break
        t=time.time()
        while time.time()-t<.25:
            u=ask(f'/{i}?since=999999')
            if u['last']!=s['last'] or u['turn']!='you':
                bad+=1; st=ask(f"/{i}?since={s['last']-1}")['steps']; print(seed,'moved by itself',s['last'],u['last'],u['turn'],[(x['kind'],x['label'],x['by']) for x in st],[m['label'] for m in s['moves'] if not m['why_not']][:4]); break
            time.sleep(.01)
        else:
            own=[m for m in s['moves'] if not m['why_not']]; m=r.choice([m for m in own if m['kind']!='end'] or own); ask(f'/{i}/move',{'move':m['id'],'at':s['last']}); moves+=1
print('moves',moves,'bad',bad)
