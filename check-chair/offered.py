"""every move offered to the person, tried on a copy: which are refused? python offered.py game secs seed0 step"""
import os, sys, time, random, collections, json
os.environ["HYPERDRAFT_STRICT"]="0"; sys.path.insert(0, os.getcwd())
import logging; logging.disable(logging.CRITICAL)
from src.table.game import Setup, table_game
from src.table.match import Match
from src.ai.core.fork import fork
game, secs, s0, mod = sys.argv[1], float(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
rules=table_game(game); decks=[d.id for d in rules.decks()]; t0=time.time(); bad=collections.Counter(); first={}; tried=0; n=0; dec=0
class R:
    def __init__(s,x): s.r=random.Random(x)
    def decide(s,g,d,p): return s.r.choice([a for a in p.legal(g,d) if not a.disabled_reason])
seed=s0-mod
while time.time()-t0<secs:
    seed+=mod; rng=random.Random(seed); n+=1
    for _ in range(200):
        a,b=rng.choice(decks),rng.choice(decks); sa,sb=rules.seat_for(a),rules.seat_for(b)
        if sa in(None,0) and sb in(None,1): break
    you=rng.randrange(2); m=Match("0"*16,Setup(game,(a,b),you,"regular",seed)); m.bots={k:R(seed) for k in m.bots}
    while m.ended is None and time.time()-t0<secs*1.1 and len(m.moves)<600:
        if m.bot_to_move: m.foe_step(); continue
        L=[x for x in m.legal() if not x.disabled_reason]; ask=m.ask(); dec+=1
        for x in rng.sample(L,min(8,len(L))):
            tried+=1
            try: r=m._port(m.you).apply(fork(m.game),x); why=None if r.ok else r.reason
            except Exception as e: why="CRASH "+repr(e)[:150]
            if why:
                key=(ask,x.kind,why.split("'")[0][:80]); bad[key]+=1
                first.setdefault(key,dict(seed=seed,decks=(a,b),you=you,after=len(m.moves),ask=ask,id=x.id,label=x.label,why=why,offered=[y.label for y in L][:12],log=m.log[:]))
        m.act(rng.choice(L).id)
print(game,"matches",n,"decisions",dec,"tried",tried,"REFUSED",dict(bad),flush=True)
for k,v in first.items():
    print("  ",json.dumps({q:w for q,w in v.items() if q!="log"})[:900],flush=True); json.dump(v,open(f"/tmp/check-chair/found-{game}-{v['seed']}-{v['after']}.json","w"))
