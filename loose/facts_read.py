"""what the guides claim, from rows with hands: facts_read.py ROWS.. (deck by deck)"""
import json,sys,math
from collections import defaultdict as dd
R=[json.loads(l) for f in sys.argv[1:] for l in open(f)]; R=[r for r in R if not r.get('err') and r['w'] is not None]
T=dd(list); H=dd(list); U=dd(list); L=dd(list); O=dd(list); N=dd(list)
KING={'Raiza the Storm Monarch','Caius the Shadow Monarch','Mobius the Frost Monarch','Thestalos the Firestorm Monarch','Zaborg the Thunder Monarch'}
for r in R:
    for i,d in enumerate((r['a'],r['b'])):
        o=(r['b'],r['a'])[i]; w=r['w']==i; b='-8' if r['turn']<=8 else '9-11' if r['turn']<=11 else '12-15' if r['turn']<=15 else '16-17' if r['turn']<=17 else '18-'
        T[d,b].append(w); L[d,o,b].append(w); O[d,o].append(w)
        if 'hand' in r:
            for c in set(r['hand'][i]): H[d,c].append(w)
            used=[c for c,_ in r['used'][i]]
            for c in set(used): U[d,c].append(w); N[d,o,c].append(w)
            if d=='Monarchs': U[d,'kings %d'%min(4,sum(c in KING for c in used))].append(w)
            for c in {'Solar Flare Dragon','Raiza the Storm Monarch','Elemental HERO Stratos','Blade Knight'}: U[d,f'{c} x{min(2,used.count(c))}'].append(w)
            for a,b2 in (('Scapegoat','Metamorphosis'),('Lava Golem','Gravity Bind'),('Ojama Trio','Secret Barrel'),('Cannon Soldier','Scapegoat'),('Marauding Captain','The A. Forces'),('Trade-In','The White Stone of Legend')):
                U[d,f'{a}+{b2}: {(a in used)+(b2 in used)}'].append(w)
p=lambda x:f'{100*sum(x)/len(x):3.0f} ({len(x)})'
for d in sorted({k[0] for k in T}):
    print('\n==',d,'; '.join(f'{b}: {p(T[d,b])}' for b in ('-8','9-11','12-15','16-17','18-') if T[d,b]))
    for o in sorted({k[1] for k in O if k[0]==d}):
        print(f'   v {o}: {p(O[d,o])} |','; '.join(f'{b}: {p(L[d,o,b])}' for b in ('-8','9-11','12-15','16-17','18-') if L[d,o,b]),end=' | ')
        base=sum(O[d,o])/len(O[d,o]); s=sorted(((sum(v)/len(v)-base)*math.sqrt(len(v)),c,v) for (x,y,c),v in N.items() if (x,y)==(d,o) and len(v)>=12); print('used best',', '.join(f'{c} {p(v)}' for _,c,v in s[::-1][:6]),'worst',', '.join(f'{c} {p(v)}' for _,c,v in s[:3]))
    m=[(sum(v)/len(v),c,v) for (x,c),v in H.items() if x==d and len(v)>=15]; m.sort(reverse=True)
    print('   first hand best',', '.join(f'{c} {p(v)}' for _,c,v in m[:8])); print('   worst',', '.join(f'{c} {p(v)}' for _,c,v in m[-5:]))
    print('   used',', '.join(f'{c} {p(v)}' for (x,c),v in sorted(U.items(),key=lambda z:-sum(z[1])/len(z[1])) if x==d and len(v)>=15))
