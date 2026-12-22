import sys,time,io,contextlib,math,statistics as st
sys.path.insert(0,'.'); sys.path.insert(0,'scripts')
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.pokemon import registry as R
    from pokemon_lab import maker
from src.ai.pokemon.port import *
mk=maker(sys.argv[1]); a,b,seed=sys.argv[2:5]
m=R.build_match(int(seed),a,b,mk(1),mk(2)); g=m.game; sds=[]
while (d:=PORT.decision(g)) is not None and g.turn<12:
    bot=m.bots[d.seat]; t=time.process_time(); act=bot.decide(g,d,PORT); t=time.process_time()-t
    if bot.tried and len(bot.tried[0].won)>=6:
        ts=[x for x in bot.tried if x.won]
        out=[]
        for x in ts[:4]:
            n=min(len(x.won),len(ts[0].won)); gaps=[p-q for p,q in zip(ts[0].won,x.won)]; sd=st.pstdev(gaps[:n]); 
            if x is not ts[0]: sds.append(sd)
            out.append(f"{PORT.action(g,bot.me,x.move).label[:44]} {x.prior:.2f} {x.mean:.3f} (n{len(x.won)} sd{sd:.2f})")
        print(g.turn,f"{t*1000:.0f}ms",' | '.join(out))
    PORT.apply(g,act)
print('median sd of gaps',st.median(sds))
