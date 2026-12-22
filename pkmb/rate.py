import sys,time,io,contextlib
sys.path.insert(0,'.'); sys.path.insert(0,'scripts')
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.pokemon import registry as R
    from pokemon_lab import maker
from src.ai.pokemon.port import *
mk=maker('hard:deals=0,policy=/tmp/pkmb/in/p3.bin'); P=R.pairings()
t0=time.process_time(); n=0; last=t0; k=0
while time.process_time()-t0<float(sys.argv[1]):
    a,b=P[n%36]; m=R.build_match(n,a,b,mk(1),mk(2)); g=m.game
    while (d:=PORT.decision(g)) is not None and g.turn<120: PORT.apply(g,m.bots[d.seat].decide(g,d,PORT))
    n+=1;k+=1
    if time.process_time()-last>5: print(f"{k/(time.process_time()-last):.0f}/s",end=' ',flush=True); last=time.process_time();k=0
print()
