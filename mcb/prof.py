import sys,os,time,random,cProfile,pstats; sys.path.insert(0,os.environ["SNAP"])
import src.cards.minecraft.world as W, src.engine.minecraft_core as C, src.ai.minecraft.bot as B
rng=random.Random(5); D=list(W.DECKS); pos=[]
for g in range(6):
    w=C.new_world((W.DECKS[rng.choice(D)],W.DECKS[rng.choice(D)]),g); w.log=None
    while w.over is None and w.turn<60:
        if w.turn in (2,6,10): pos.append(w.copy())
        turn=w.turn
        for a in B.plan(w,w.me,B.LEVELS["regular"],rng):
            if a not in C.legal(w): break
            C.apply(w,a)
            if w.over is not None or w.turn!=turn: break
def go():
    for p in pos:
        for _ in range(3):
            c=p.copy(); B.play_on(c,c.me)
n=0
v=B.value
t=time.process_time(); go(); print(time.process_time()-t, "for", 3*len(pos))
p=cProfile.Profile(); p.runcall(go); pstats.Stats(p).sort_stats("tottime").print_stats(22)
