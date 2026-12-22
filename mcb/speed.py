import sys,os,time,random; sys.path.insert(0,os.environ["SNAP"])
import src.cards.minecraft.world as W, src.engine.minecraft_core as C, src.ai.minecraft.bot as B
def run():
    rng=random.Random(5); D=list(W.DECKS); tp=[0,0]; na=0; ta=0; pos=[]
    for g in range(6):
        w=C.new_world((W.DECKS[rng.choice(D)],W.DECKS[rng.choice(D)]),g); w.log=None
        while w.over is None and w.turn<60:
            if w.turn in (2,6,10): pos.append(w.copy())
            t=time.process_time(); acts=B.plan(w,w.me,B.LEVELS["regular"],rng); tp[0]+=time.process_time()-t; tp[1]+=1; turn=w.turn
            for a in acts:
                if a not in C.legal(w): break
                C.apply(w,a)
                if w.over is not None or w.turn!=turn: break
    print("regular s/turn %.4f"%(tp[0]/tp[1]))
    for lv in ("hard",):
        t=time.process_time()
        for p in pos: B.plan(p,p.me,B.LEVELS[lv],rng)
        print(lv,"s/turn %.3f"%((time.process_time()-t)/len(pos)))
    for name in ("quick","answer"):
        t=time.process_time(); turns=0
        for p in pos:
            c=p.copy(); 
            for _ in range(60):
                if c.over is not None: break
                getattr(B,name)(c); turns+=1
        dt=time.process_time()-t; print(name,"playout %.4f s, %.5f a turn, %.1f turns"%(dt/len(pos),dt/turns,turns/len(pos)))
run()
if "pypy" in sys.version.lower(): run(); run()
