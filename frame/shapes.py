import json,urllib.request,random,sys,collections
B='http://127.0.0.1:8101/api/table'
def call(p,b=None):
    r=urllib.request.Request(B+p, None if b is None else json.dumps(b).encode(), {'content-type':'application/json'}); return json.load(urllib.request.urlopen(r,timeout=60))
g=sys.argv[1]; random.seed(3)
seen=collections.OrderedDict(); beats=collections.Counter(); ex={}
for seed in range(int(sys.argv[2]) if len(sys.argv)>2 else 1):
    p=call('',{'game':g,'level':'regular','seed':seed+5}); i=0
    while not p['over'] and i<60:
        for s in p['steps']:
            for b in s['beats']: beats[(str(b.get('kind',b.get('type'))),tuple(sorted(b)))]+=1; ex.setdefault(str(b.get('kind')),json.dumps(b)[:230])
        if p['turn']!='you':
            p=call(f"/{p['id']}?since={p['last']}&wait=20"); continue
        b=None
        for m in p['moves']:
            k=(p['ask'],m['kind'],'src' if m['source'] else '-', m['placement'] and ''.join('#' if c.isdigit() else c for c in m['placement'])[:22], len(m['targets']), len(m['modes']), m['x'] is not None, bool(m['attackers']), bool(m['blocks']), bool(m['why_not']))
            if k not in seen: seen[k]=[0,m['label'][:70],(m['why_not'] or '')[:40]]
            seen[k][0]+=1
        ok=[m for m in p['moves'] if not m['why_not']]
        if not ok: print('NO MOVES', p['ask']); break
        m=random.choice(ok); p=call(f"/{p['id']}/move",{'move':m['id'],'at':p['last']}); i+=1
print('==',g,'moves made',i,'over',p['over'])
for k,v in seen.items(): print(k,v)
print('beats',[(k[0],n) for k,n in beats.most_common(30)]); [print('   ',v) for v in list(ex.values())[:9]]
