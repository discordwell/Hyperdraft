"""Real bots on both seats of the page's match: how often do they make a move that is not on the list, and can the match be loaded again?"""
import os, sys, random, collections, time; sys.path.insert(0, os.getcwd()); os.environ["HYPERDRAFT_STRICT"]="0"
import logging; logging.disable(50)
from src.table.game import Setup, table_game, GAME_IDS
from src.table.match import Match
from tests.table.test_match import enabled
g, level, N = sys.argv[1], sys.argv[2], int(sys.argv[3]); r=table_game(g); ds=[d.id for d in r.decks()] or list(r.first_match())
fix=sys.argv[4] if len(sys.argv)>4 else None
c=collections.Counter(); ex=[]; t=time.time()
for seed in range(N):
    if time.time()-t>200: break
    rng=random.Random(seed); you=seed%2
    a=rng.choice([d for d in ds if r.seat_for(d) in (None,0)]); b=rng.choice([d for d in ds if r.seat_for(d) in (None,1)])
    dk=[a,b]
    if fix and r.seat_for(fix) is None: dk[1-you]=fix
    m=Match("0"*16,Setup(g,tuple(dk),you,level,seed)); off=0
    me=r.bot(m.you,dk[you],level,seed) if hasattr(r,"bot") else None
    try:
        for _ in range(400):
            if m.ended: break
            if m.bot_to_move:
                legal={x.id for x in m._legal()}; k=len(m.moves); d=m.ask(m.mover); m.foe_step()
                if len(m.moves)>k and m.moves[k] not in legal: off+=1; ex.append((seed,dk,d,m.moves[k],m.steps[-1].label))
            else:
                e=enabled(m); mv=rng.choice(e)
                m.act(mv.id)
    except Exception as e: c["raised "+type(e).__name__]+=1; ex.append((seed,repr(e)[:200]))
    c["matches"]+=1; c["moves"]+=len(m.moves); c["bot moves not on the list"]+=off; c["faults"]+=len(m.faults)
    if m.faults: ex.append((seed,"fault",m.faults[0]["where"],m.faults[0]["trace"][-250:]))
    try: Match.replay("0"*16,m.setup,m.log)
    except Exception as e: c["matches that cannot be loaded again"]+=1; ex.append((seed,dk,type(e).__name__,str(e)))
print(g,level,dict(c)); [print("   ",x) for x in ex[:5]]
