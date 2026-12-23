import json,random,urllib.request as u
S='http://127.0.0.1:8491/api/table'
def ask(p,b=None):
    r=u.Request(S+p,data=json.dumps(b).encode() if b is not None else None,headers={'Content-Type':'application/json'})
    return json.load(u.urlopen(r))
import time
def mine(p):
    steps=p['steps']
    for _ in range(200):
        if p.get('over') or (p['turn']=='you' and p['moves'] and not p.get('moving')): break
        time.sleep(.05);q=ask(f"/{p['id']}?since={p['last']}");steps=steps+q['steps'];p=q
    p['steps']=steps;return p
def new(seed): return mine(ask('',{'game':'scp','level':'regular','seed':seed,'deck':'graves','foe_deck':'nightshift'}))
RANK={'open':0,'walk':1,'break':2,'run':3}
for seed in range(1,40):
    p=new(seed);id=p['id'];told=[]
    for n in range(60):
        if p.get('over') or not p.get('moves'): break
        ms=[m for m in p['moves'] if not m.get('why_not') and m['kind'] not in('undo','concede')]
        if not ms: break
        b=p['steps'][-1]['board'];opens=[m for m in ms if m['kind']=='open']
        def rank(m):
            if m['kind']=='run': return 3 if (m.get('placement') or '').startswith('cell') and any(c['place']==m['placement'] and c['card'] for c in b['cells']) else 9
            return RANK.get(m['kind'],5+random.Random(n*7+seed).random())
        m=min(ms,key=rank);print(n,p["last"],m["kind"],m["label"],m.get("placement"),flush=True);at=p['last'];hand=b['you']['hand_size'];cell=b.get('run') and not b['run']['office']
        p=mine(ask(f'/{id}/move',{'move':m['id'],'at':at}));told.append(m['label'])
        if m['kind']=='open' and cell:
            hit=[s['board'].get('shown') for s in p['steps'] if s['board'].get('shown')]
            o=[h.get('outcome') for h in hit]
            print(seed,n,o,[h.get('burns') for h in hit])
            if any(x not in('stolen',None) for x in o):
                q=new(seed)
                for l in told[:-1]:
                    k=[m for m in q['moves'] if m['label']==l and not m.get('why_not')]
                    if not k: print('parted',l);break
                    q=mine(ask(f"/{q['id']}/move",{'move':k[0]['id'],'at':q['last']}))
                else:
                    d=json.load(open('~/lab/scp-8/parked.json'));d['lie']=q['id'];json.dump(d,open('~/lab/scp-8/parked.json','w'));print('kept',q['id'],[m['label'] for m in q['moves']]);raise SystemExit
