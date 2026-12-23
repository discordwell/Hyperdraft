"""an.py ROWS.. [--kind play,burn] [--deck x] [--min 40] [--hi .9] [--lo .05] [--by deck]
Per key: turns offered, share of those turns it was taken; seats that were ever offered it: won when taken at least once / never; and won when taken on the first turn it was offered / later or never."""
import argparse, json, math, sys
from collections import defaultdict, Counter
q=argparse.ArgumentParser(); q.add_argument('rows',nargs='+')
for k,v in dict(kind='',deck='',min=40,hi=0.,lo=1.,level='',sort='rate').items(): q.add_argument('--'+k,type=type(v),default=v)
q.add_argument('--by',action='store_true'); q.add_argument('--sizes',action='store_true'); o=q.parse_args()
R=[r for p in o.rows for r in map(json.loads,open(p)) if 'err' not in r]
W={}; tot=defaultdict(lambda:[0,0]); K=defaultdict(lambda:[0,0,[0,0],[0,0],[0,0],[0,0]]); size=defaultdict(Counter); fw=[0,0]
SKIP={'end','pass','end_turn','keep','done','no attack','no block','hold','let'}
for r in R:
    if o.level and o.level not in(r['la'],r['lb']): continue
    x=[.5,.5] if r['w'] is None else [float(r['w']==0),float(r['w']==1)]
    if r['first'] is not None: fw[0]+=x[r['first']]; fw[1]+=1
    seen=({},{}) 
    for i in (0,1): d=(r['a'],r['b'])[i]; tot[d][0]+=x[i]; tot[d][1]+=1
    for s,t,kinds,of,ch in r['turns']:
        d=(r['a'],r['b'])[s]; c=set(ch)
        if kinds.get('main'): size[d][sum(1 for k in ch if k not in SKIP)]+=1
        for k in of:
            e=K[(d if o.by else '',k)]; e[0]+=1; e[1]+=k in c
            z=seen[s].setdefault(k,[k in c,k in c]); z[1]|=k in c
    for i in (0,1):
        d=(r['a'],r['b'])[i]
        for k,(f,a) in seen[i].items():
            e=K[(d if o.by else '',k)]; z=e[2 if a else 3]; z[0]+=x[i]; z[1]+=1; z=e[4 if f else 5]; z[0]+=x[i]; z[1]+=1
n=len(R); print(f'{n} matches, who begins {100*fw[0]/max(1,fw[1]):.0f}, turns {sum(r["turn"] or 0 for r in R)/n:.1f}; '+', '.join(f'{d} {100*a/b:.0f}/{b}' for d,(a,b) in sorted(tot.items(),key=lambda z:-z[1][0]/z[1][1])))
if o.sizes:
    for d,c in size.items():
        m=sum(c.values()); mu=sum(k*v for k,v in c.items())/m; sd=math.sqrt(sum((k-mu)**2*v for k,v in c.items())/m)
        print(f'{d[:24]:24} moves a turn {mu:.1f} sd {sd:.1f}: '+' '.join(f'{k}:{100*c[k]/m:.0f}' for k in range(0,13))+f' 13+:{100*sum(v for k,v in c.items() if k>12)/m:.0f}')
p=lambda z:f'{100*z[0]/z[1]:3.0f}/{z[1]:<4}' if z[1] else '  -     '
out=[]
for (d,k),e in K.items():
    if e[0]<o.min or o.kind and k.split(':')[0] not in o.kind.split(',') or o.deck and d and o.deck not in d: continue
    r=e[1]/e[0]
    if not(r>=o.hi or r<=0) and o.hi: continue
    if r>o.lo and o.lo<1 and not o.hi: continue
    out.append((r,d,k,e))
for r,d,k,e in sorted(out,key=lambda z:(z[1],-z[0]) if o.by else -z[0]): print(f'{d[:10]:10} {k[:44]:44} {100*r:3.0f} of {e[0]:5}  ever {p(e[2])} never {p(e[3])} at once {p(e[4])} later {p(e[5])}')
