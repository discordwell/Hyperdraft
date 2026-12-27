import json,urllib.request as u,sys,itertools,collections
B='http://127.0.0.1:8661'
def call(p,b=None):
    q=u.Request(B+p,json.dumps(b).encode() if b is not None else None,{'Content-Type':'application/json'}); return json.load(u.urlopen(q))
ds=['forge','ethos','mirth','bulwark']; out=collections.defaultdict(list)
for s in range(1,41):
    d=ds[s%4]; f=ds[(s//4+1+s)%4]
    i=call('/api/table',dict(game='clankers',level='hard',seed=1000+s,deck=d,foe_deck=f))['id']
    import time
    for _ in range(60):
        P=call(f'/api/table/{i}?since=-1'); b=P['steps'][-1]['board']
        if P['turn']!='you': time.sleep(.15); continue
        if P['ask']!='mulligan': break
        h=b['cards']; done=False; seen=set()
        for m in P['moves']:
            if m['kind']=='back under':
                c=h[m['source']]; n=c['name']
                if (c.get('cost') or 0)>=5 or n in seen: call(f'/api/table/{i}/move',dict(move=m['id'],at=P['last'])) ; done=True; break
                seen.add(n)
        if not done:
            m=[m for m in P['moves'] if m['kind']=='keep'][0]; call(f'/api/table/{i}/move',dict(move=m['id'],at=P['last']))
    print(s,d,P['ask'],[m['label'] for m in P['moves'] if not m['why_not']][:9]) if s<5 else None
    import time
    for _ in range(100):
        P=call(f'/api/table/{i}?since=-1')
        if P['turn']=='you' and P['ask']=='main': break
        time.sleep(.1)
    comp=3 if any(x['by']=='foe' and x['kind']=='end' for x in P['steps']) else 2
    out[d].append((i,comp,P))
json.dump({k:[(i,c,P['moves'],P['steps'][-1]['board']) for i,c,P in v] for k,v in out.items()},open('/tmp/c14j-t1.json','w'))
