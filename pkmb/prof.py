import sys,time,cProfile,pstats,io,contextlib
sys.path.insert(0,'.')
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.pokemon import registry as R
from src.ai.pokemon.port import *
lvl=sys.argv[1]; n=int(sys.argv[2])
P=[('Charizard','Gardevoir'),('Miraidon','Chien-Pao'),('Dragapult','Festival')]
def run():
    pos=turns=0
    for s in range(n):
        a,b=P[s%3]; m=R.build_match(s,a,b,R.BOTS[lvl](1,a),R.BOTS[lvl](2,b)); g=m.game
        while (d:=PORT.decision(g)) is not None: PORT.apply(g,m.bots[d.seat].decide(g,d,PORT))
        pos+=sum(b.nodes for b in m.bots.values()); turns+=g.turn
    return pos,turns
t=time.process_time()
if len(sys.argv)>3:
    p=cProfile.Profile(); r=p.runcall(run); pstats.Stats(p).sort_stats('tottime').print_stats(32)
else: r=run()
t=time.process_time()-t
print(r, f"{t:.1f}s {t/r[0]*1e6:.0f}us a position, {t/n:.2f}s a match")
