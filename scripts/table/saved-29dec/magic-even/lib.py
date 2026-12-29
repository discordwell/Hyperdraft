import sys
from collections import Counter
from statistics import mean
from table import rows
foe=sys.argv[1]
for level in ('hard','regular'):
    R=[r for r in rows(sys.argv[2:]) if r['level']==level and {r['a'],r['b']}=={foe,'dimir'}]
    me=0 if R[0]['a']=='dimir' else 1
    c=Counter(); wins=Counter(); first=[]; at=[]
    for r in R:
        T=r['turns']; demon=None; mills=0; before=0
        for x,y in zip(T,T[1:]):
            mine=x[1]==me; fl=x[2+1-me][5]; fl2=y[2+1-me][5]; ml=x[2+me][5]; ml2=y[2+me][5]
            if demon is None and fl2<=6 and fl>12 or demon is None and fl2<=6 and ml2<=6: demon=y[0]; at.append((demon, x[2+1-me][5], x[2+me][5])); continue
            if mine and fl-fl2>=4:
                if demon: mills+=1
                else: before+=1
        k=('demon' if demon else 'none', 'reef after' if mills else '-', 'reef before' if before else '-')
        c[k]+=1; wins[k]+= .5 if r['w'] is None else r['w']==me
    print(foe, level, 'demon down on turn', mean(a[0] for a in at) if at else 0, 'libraries before it: theirs', mean(a[1] for a in at) if at else 0,'ours', mean(a[2] for a in at) if at else 0)
    for k in sorted(c): print('  ',k,c[k],'wins',round(100*wins[k]/c[k]))
