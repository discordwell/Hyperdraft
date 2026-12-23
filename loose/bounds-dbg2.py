import sys, time
sys.path[:0]=["~/wt/bounds-1"]
sys.path.insert(0,"~/wt/bounds-1/tests/table")
import test_depths as T
from src.ai.depths import win as W
from collections import Counter
for dmg in ((0,)*6, (0,1,2,2,0,1)):
    s=T._before_the_dark(dmg); w=W.Win(s); w.room=10**9; root=w._as_seen(s)
    by=[]
    for m in W.different(root, W.moves(root)):
        if m.kind=="end": continue
        a=w.room; t=time.time(); n=len(w._outcomes(root,m)); by.append((a-w.room, n, m.kind, m.depth, m.source))
    by.sort(key=lambda x: -x[0]); print(sum(x[0] for x in by), len(by), by[:8])
s=T._before_the_dark(); w=W.Win(s); w.room=10**9; root=w._as_seen(s)
m=[m for m in W.moves(root) if m.kind=="dive" and m.source=="f0"][0]
met=w._met(root, W._after(root,m)); print(met, [(root.boats[i].card.name, root.boats[i].damage, root.boats[i].since) for i in met])
g=[root]
for i in met:
    g=[x for y in g for x in w._guesses(y,i)]; k={W.place(x) for x in g}; print(i, len(g), len(k))
    g=list({W.place(x):x for x in g}.values())
print(Counter(tuple(sorted(x.boats[i].card.name for i in met)) for x in g))
