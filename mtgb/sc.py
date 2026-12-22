"""sc.py DECK FILE... : this deck's wins in each file, by opponent, and in all"""
import sys,collections; sys.path.insert(0,'/tmp/mtgb'); from fit import load
D=sys.argv[1]
for f in sys.argv[2:]:
    c=collections.defaultdict(lambda:[0,0]); t=[]
    for r in load(f.split('+')):
        if D not in (r['a'],r['b']) or r['win'] is None or r['a']==r['b']: continue
        o=r['b'] if r['a']==D else r['a']; won=(r['a'],r['b'])[r['win']]==D; c[o][0]+=won; c[o][1]+=1; t.append(r['turns'])
    w=sum(x[0] for x in c.values()); n=sum(x[1] for x in c.values())
    if n: print(f"{f:22} {w}/{n} = {100*w/n:.0f} +-{196*(w/n*(1-w/n)/n)**.5:.0f}  turns {sorted(t)[n//2]}  "+'  '.join(f"{o} {x[0]}/{x[1]}" for o,x in sorted(c.items())))
