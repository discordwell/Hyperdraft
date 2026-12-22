import sys,time,io,contextlib
from collections import Counter
sys.path.insert(0,'.'); sys.path.insert(0,'scripts')
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.pokemon import registry as R
    from pokemon_lab import maker
from src.ai.pokemon.port import *
mk=maker(sys.argv[1]); n=int(sys.argv[2])
P=[('Charizard','Gardevoir'),('Miraidon','Chien-Pao'),('Dragapult','Festival')]
deals=[];wide=[];dec=0;turns=0
t=time.process_time()
for s in range(n):
    a,b=P[s%3]; m=R.build_match(s,a,b,mk(1),mk(2)); g=m.game
    while (d:=PORT.decision(g)) is not None and g.turn<120:
        bot=m.bots[d.seat]; act=bot.decide(g,d,PORT); dec+=1
        if bot.tried: deals.append(max(len(x.won) for x in bot.tried)); wide.append(sum(1 for x in bot.tried if x.won))
        PORT.apply(g,act)
    turns+=g.turn
t=time.process_time()-t
plays=sum(b.nodes for b in m.bots.values())
print(f"{dec/n:.0f} decisions a match, {len(deals)/n:.0f} thought about, wide {sum(wide)/len(wide):.1f}, deals {sum(deals)/len(deals):.1f}, {t/n:.1f}s a match, last match {plays} plays")
print(sorted(Counter(deals).items()))
