"""sum.py ROWS.. [--hi 85] [--lo 3] [--min 60] [--deck d]  kinds per turn; keys (nearly) always / never taken when offered; sizes of turns"""
import argparse, json, math, sys
from collections import defaultdict, Counter
q=argparse.ArgumentParser(); q.add_argument('rows',nargs='+'); q.add_argument('--hi',type=float,default=85); q.add_argument('--lo',type=float,default=3); q.add_argument('--min',type=int,default=60); q.add_argument('--deck',default=''); q.add_argument('--grep',default='')
o=q.parse_args()
R=[r for p in o.rows for r in map(json.loads,open(p)) if 'err' not in r]
SK={'end','pass','end_turn','keep','done','no attack','no block','hold','let','first'}
K=defaultdict(lambda:[0,0]); KK=defaultdict(lambda:[0,0,0]); E=defaultdict(lambda:[[0,0],[0,0]]); T=defaultdict(lambda:[0,0]); size=defaultdict(Counter); fw=[0,0]; un=Counter()
for r in R:
    x=[.5,.5] if r['w'] is None else [float(r['w']==0),float(r['w']==1)]
    D=(r['a'],r['b'])
    for i in (0,1): T[D[i]][0]+=x[i]; T[D[i]][1]+=1
    if r['first'] is not None: fw[0]+=x[r['first']]; fw[1]+=1
    ev=defaultdict(int)
    for s,t,kinds,of,ch in r['turns']:
        if o.deck and D[s]!=o.deck: continue
        c=Counter(ch); 
        for k in of: K[k][0]+=1; K[k][1]+=k in c; ev[s,k]|=k in c
        a={k.split(':')[0] for k in of}; b=Counter(k.split(':')[0] for k in ch)
        for k in a: KK[k][0]+=1; KK[k][1]+=k in b; KK[k][2]+=b[k]
        if kinds.get('main') or not any('main' in y[2] for y in r['turns'][:1]): size[D[s]][sum(v for k,v in c.items() if k not in SK)]+=1
    for (s,k),v in ev.items(): e=E[k][0 if v else 1]; e[0]+=x[s]; e[1]+=1; un[k]+=x[s]*0
p=lambda z:f'{100*z[0]/z[1]:3.0f}/{z[1]:<4}' if z[1] else '  -     '
n=len(R); print(f'{n} matches, who begins {p(fw)}, turns {sum(r["turn"] or 0 for r in R)/n:.1f}; '+', '.join(f'{d[:14]} {p(z)}' for d,z in sorted(T.items(),key=lambda z:-z[1][0]/z[1][1])))
print('KINDS (turns offered, % of them taken, times a turn when offered): '+'; '.join(f'{k} {a} {100*b/a:.0f}% {c/a:.1f}' for k,(a,b,c) in sorted(KK.items(),key=lambda z:-z[1][0]) if a>=o.min))
def rows(f,t):
    print(t)
    for k,(a,b) in sorted(K.items(),key=lambda z:-z[1][1]/z[1][0]):
        if a>=o.min and f(100*b/a) and (not o.grep or o.grep in k): print(f'  {k[:46]:46} {100*b/a:3.0f} of {a:5}  a match taken {p(E[k][0])} never {p(E[k][1])}')
rows(lambda v:v>=o.hi,'ALWAYS'); 
lo=[(k,a,b) for k,(a,b) in K.items() if a>=o.min and 100*b/a<=o.lo and k not in SK and (not o.grep or o.grep in k)]
print('NEVER: '+'; '.join(f'{k} {100*b/a:.0f}% of {a} (won {p(E[k][0])}|{p(E[k][1])})' for k,a,b in sorted(lo,key=lambda z:-z[1])[:70]))
if not o.grep:
  for d,c in size.items():
    m=sum(c.values()); mu=sum(k*v for k,v in c.items())/m; sd=math.sqrt(sum((k-mu)**2*v for k,v in c.items())/m)
    print(f'{d[:24]:24} choices a turn {mu:.1f} sd {sd:.1f}: '+' '.join(f'{k}:{100*c[k]/m:.0f}' for k in range(0,13))+f' 13+:{100*sum(v for k,v in c.items() if k>12)/m:.0f}')
