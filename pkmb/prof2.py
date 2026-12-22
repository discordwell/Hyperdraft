import sys,time,cProfile,pstats,io,contextlib
sys.path.insert(0,'.'); sys.path.insert(0,'scripts')
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.pokemon import registry as R
    from pokemon_lab import maker
from src.ai.pokemon.port import *
mk=maker(sys.argv[1]); n=int(sys.argv[2])
P=[('Charizard','Gardevoir'),('Miraidon','Chien-Pao'),('Dragapult','Festival')]
def run():
    dec=turns=0
    for s in range(n):
        a,b=P[s%3]; m=R.build_match(s,a,b,mk(1),mk(2)); g=m.game
        while (d:=PORT.decision(g)) is not None and g.turn<120: PORT.apply(g,m.bots[d.seat].decide(g,d,PORT)); dec+=1
        turns+=g.turn
    return dec,turns
t=time.process_time()
if len(sys.argv)>3:
    p=cProfile.Profile(); r=p.runcall(run); pstats.Stats(p).sort_stats('tottime').print_stats(25)
else: r=run()
t=time.process_time()-t
print(r, f"{t:.1f}s {t/r[0]*1e6:.0f}us a decision, {t/n:.3f}s a match")
