import json,sys,collections
R=[r for p in sys.argv[1:] for r in map(json.loads,open(p)) if r.get('w') in (0,1)]; p=lambda a:f"{100*sum(a)/len(a):.0f}%({len(a)})" if a else '-'
S=collections.defaultdict(list)
for r in R:
    for z in (0,1):
        b=r.get('big'); S[r['ab'[z]]].append(dict(win=r['w']==z,t=(r['turn']+1)//2,v=(b[z].get('3',99) if b else None),fv=(b[1-z].get('3',99) if b else None)))
for d,L in S.items():
    B=[x for x in L if x['v'] is not None]
    print(d,p([x['win'] for x in L]),'| ends in 5 turns or less',p([x['win'] for x in L if x['t']<=5]),'6-9',p([x['win'] for x in L if 6<=x['t']<=9]),'more than 9',p([x['win'] for x in L if x['t']>9]),'| vast first',p([x['win'] for x in B if x['v']<x['fv']]),'second',p([x['win'] for x in B if x['v']>x['fv']]),'never vast',p([x['win'] for x in B if x['v']==99]),'vast by turn 2',p([x['win'] for x in B if x['v']<=2]),'3',p([x['win'] for x in B if x['v']==3]))
B=[r for r in R if r.get('big')]
v=[r['w']==(0 if r['big'][0].get('3',99)<r['big'][1].get('3',99) else 1) for r in B if r['big'][0].get('3',99)!=r['big'][1].get('3',99)]
g=[r['w']==(0 if r['big'][0].get('2',99)<r['big'][1].get('2',99) else 1) for r in B if r['big'][0].get('2',99)!=r['big'][1].get('2',99)]
print('first vast',p(v),'first grown',p(g),'first to lead by two',p([r['w']==r['two'] for r in B if r['two'] is not None]),'empty deck',p([r['empty'] for r in R]),'median own turns',sorted((r['turn']+1)//2 for r in R)[len(R)//2])
for k in ('2','3'):
    c=collections.Counter(x.get(k,99) for r in B for x in r['big']); n=sum(c.values()); print('first of size',k,'by own turn',{a:round(100*b/n) for a,b in sorted(c.items())} if n else '')
P=collections.defaultdict(list)
for r in B: P[tuple(sorted((r['a'],r['b'])))].append(r)
for k,x in sorted(P.items()): print(k,'lead changes hands in',p([r['lead']>0 for r in x]),'median own turns',sorted((r['turn']+1)//2 for r in x)[len(x)//2])
