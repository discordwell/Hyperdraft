import sys,time,random; sys.path.insert(0,'.')
from src.ai.minecraft import bot as B, registry as R
from src.engine import minecraft_core as C
D=sorted({p[0] for p in R.pairings()}); ws=[]
for s in range(30):
    w=C.new_world((R.deck_list(D[s%5]),R.deck_list(D[s%5])),s)
    for _ in range(4+s%9):
        if w.over is None: B.quick(w)
    if w.over is None: ws.append(w)
for n,f in (('quick to the end',lambda c:B.play_on(c,0)),('answer and five',lambda c:B.answered(c,0))):
    t=time.process_time()
    for _ in range(4): [f(w.copy()) for w in ws]
    print(n,'%.1f ms'%(1000*(time.process_time()-t)/4/len(ws)))
