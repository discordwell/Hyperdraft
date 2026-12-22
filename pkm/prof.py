import sys,time; sys.path.insert(0,__import__('os').environ.get('PKM_SRC','~/wt/pokemon'))
import contextlib,io
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.pokemon import registry as R
la,lb,n=sys.argv[1:4]
from src.ai.pokemon.port import *
from src.cards.pokemon.printed.decks import DECKS
names=list(DECKS); t0=time.process_time(); plans=turns=pos=0
def run():
    global plans,turns,pos
    for s in range(int(n)):
        a,b=names[s%6],names[(s+1+s//6)%6]
        m=R.build_match(s,a,b,R.BOTS[la](1,a),R.BOTS[lb](2,b)); g=m.game
        while (d:=PORT.decision(g)) is not None:
            try: act=m.bots[d.seat].decide(g,d,PORT); plans+=1
            except StopIteration: print(g.asked, PORT.moves(g), [a.id for a in PORT.legal(g,d)]); raise
            PORT.apply(g,act)
        turns+=g.turn; pos+=sum(x.nodes for x in m.bots.values())
if len(sys.argv)>4:
    import cProfile,pstats; p=cProfile.Profile(); p.runcall(run); pstats.Stats(p).sort_stats(sys.argv[4]).print_stats(30)
else: run()
t=time.process_time()-t0
print(f"{la} {lb} {n} matches: {t/int(n):.2f}s each, turns {turns/int(n):.1f}, moves {plans/int(n):.0f}, positions {pos/int(n):.0f}, {t/max(1,pos)*1e6:.0f}us a position")
