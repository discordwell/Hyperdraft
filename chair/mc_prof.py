import contextlib, io, random, sys, time
sys.path.insert(0,".")
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.minecraft import registry
    from src.ai.minecraft import bot as B
    from src.ai.minecraft.port import PORT, SEATS
import gc; gc.disable()
m=registry.build_match(1,"builder","raider",registry.BOTS["hard"](1,"builder"),registry.BOTS["hard"](2,"raider"))
g=m.game; n=0
while (d:=PORT.decision(g)) is not None:
    if n%12==0:
        w=g.world; t=time.perf_counter(); k=0; ends=[]
        for s in range(6):
            c=w.copy(); B.C.deal_hidden(c,w.me,random.Random(s)); turns=0
            while c.over is None and turns<60: B.answer(c); turns+=1
            k+=turns; ends.append((c.over,turns))
        dt=time.perf_counter()-t
        print(n,"playouts: %.0f ms each, %.1f ms a turn"%(dt/6*1000,dt/k*1000),ends, flush=True)
    PORT.apply(g,m.bots[d.seat].decide(g,d,PORT)); n+=1
