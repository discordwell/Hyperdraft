import json,sys,collections
rows=[]; n=0
for l in open(sys.argv[1]):
    try: x=json.loads(l)
    except Exception: continue
    n+=1; rows+=[{**w,'m':x['seed'],'d':x['d']} for w in x['rows']]
N=[int(v) for v in sys.argv[2].split(',')]
print('matches',n,'turns',len(rows))
for k,b in enumerate(N):
    ts=sorted(w['t'][k] for w in rows); f=[w for w in rows if w['found'][k] is not None]
    print(b,'found',len(f),'of them won by Hard in that turn',sum(w['won'] for w in f),'| won by Hard, not found here',sum(w['won'] and w['found'][k] is None for w in rows),'| s median %.4f p90 %.3f p99 %.3f max %.3f'%(ts[len(ts)//2],ts[int(len(ts)*.9)],ts[int(len(ts)*.99)],ts[-1]),'| lengths',sorted(collections.Counter(len(w['found'][k]) for w in f).items()))
last=len(N)-1
for k in range(last):
    m=[w for w in rows if w['found'][last] is not None and w['found'][k] is None]
    for w in m[:6]: print('  only with',N[last],'not',N[k],w['d'],w['m'],w['at'],w['found'][last])
for w in [w for w in rows if w['won'] and w['found'][last] is None][:12]: print('  not found',w['d'],w['m'],w['at'],w['turn'])
