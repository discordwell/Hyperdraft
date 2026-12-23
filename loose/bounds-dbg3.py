import sys, time
sys.path[:0]=["~/wt/bounds-1"]
sys.path.insert(0,"~/wt/bounds-1/tests/table")
import test_depths as T
from src.engine import depths_core as C
from src.ai.depths import win as W, _old_win as O
n=[0]; copy=C.Sea.copy
def counted(self):
    n[0]+=1; return copy(self)
C.Sea.copy=counted
for dmg in ((0,)*6, (0,1,2,2,0,1)):
    for X in (O,W):
        s=T._before_the_dark(dmg); w=X.Win(s)
        if X is W: w.room=10**9
        root=w._as_seen(s); a=n[0]; r=[len(w._outcomes(root,m)) for m in X.different(root, X.moves(root)) if m.kind!="end"]
        print(X.__name__, dmg, "copies at the root", n[0]-a, "outcomes", sum(r), max(r))
        for nodes in (1,16,80):
            s=T._before_the_dark(dmg); w=X.Win(s); a=n[0]; t=time.process_time(); ok=w.found(s,nodes,lambda: False); print("   ", nodes, "nodes", ok, n[0]-a, "copies", round(time.process_time()-t,1),"s", "left", w.left)
