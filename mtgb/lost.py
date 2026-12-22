"""lost.py DECK FILE... : a line for each match this deck lost: what stood and what was held at the end"""
import sys; sys.path.insert(0,'/tmp/mtgb'); from fit import load
from collections import Counter
LAND=('Forest','Swamp','Mountain','Island','Plains','Verge','Passage','Fountain','Tomb','Marsh','Archive','Pool','Sanctum','Grave','Vein','Vents','Canal','Agna','Parlor','Village','Falls','Sewers','Field','Tunnel','Ba Sing')
land=lambda c: any(w in c for w in LAND); f=lambda L: ', '.join(f'{n} {c}' if n>1 else c for c,n in Counter(c for c in L if not land(c)).items())
for r in load(sys.argv[2:]):
    for i in (0,1):
        if (r['a'],r['b'])[i]==sys.argv[1] and r['win']==1-i:
            print(f"{(r['a'],r['b'])[1-i]:5} {'1st' if i==0 else '2nd'} t{r['turns']} their life {r['life'][1-i]} {r['by'][:5]} my lands {sum(map(land,r['play'][i]))} | {f(r['play'][i])} | HAND {f(r['hand'][i])} | THEIRS {f(r['play'][1-i])}")
