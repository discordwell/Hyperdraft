import sys,time,io,contextlib
sys.path.insert(0,'.'); sys.path.insert(0,'scripts')
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.pokemon import registry as R
    from pokemon_lab import maker
from src.ai.pokemon.port import *
mk=maker(sys.argv[1]); n=int(sys.argv[2]); T=[]
P=[('Charizard','Gardevoir'),('Miraidon','Chien-Pao'),('Dragapult','Festival')]
for s in range(n):
    a,b=P[s%3]; m=R.build_match(s+5,a,b,mk(1),mk(2)); g=m.game
    while (d:=PORT.decision(g)) is not None and g.turn<120:
        t=time.process_time(); act=m.bots[d.seat].decide(g,d,PORT); t=time.process_time()-t
        T.append((t,g.turn,act.label)); PORT.apply(g,act)
T.sort(reverse=True); N=len(T)
print(f"{N/n:.0f} moves a match; mean {1000*sum(t for t,_,_ in T)/N:.0f} ms; 95% {T[N//20][0]*1000:.0f} ms; slowest {[(round(t,2),k,l[:30]) for t,k,l in T[:4]]}; {sum(t for t,_,_ in T)/n:.1f}s a match")
