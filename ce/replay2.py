"""Every pairing's match, played at random with undo and concede, by the real bot now and then; again in a process with another hash seed.
play OUT GAMES SEEDS MOVES / again OUT"""
import os, sys, json, random, traceback
sys.path.insert(0, os.getcwd()); os.environ.setdefault("HYPERDRAFT_STRICT","1")
from dataclasses import asdict
from src.table.game import Setup, table_game
from src.table.match import Match
from tests.table.another_process import shown
from tests.table.test_match import _Random, enabled
def play(game, seed, moves):
    r=table_game(game); ds=[d.id for d in r.decks()]; rng=random.Random(seed*7+1)
    if not ds: ds=list(r.first_match())
    a=rng.choice([d for d in ds if r.seat_for(d) in (None,0)]); b=rng.choice([d for d in ds if r.seat_for(d) in (None,1)])
    m=Match("0"*16, Setup(game,(a,b),seed%2,"regular",seed)); real=seed%3==2
    if not real: m.bots={p:_Random(seed) for p in m.bots}
    u=0
    for _ in range(moves if not real else moves//4):
        while m.foe_step(): pass
        if m.ended: break
        m.act(rng.choice(enabled(m)).id)
        if m.undo_refusal is None and rng.random()<.25: m.undo(); u+=1
    if not m.ended and seed%4==1: m.concede()
    return {"setup":asdict(m.setup),"log":m.log,"shown":shown(m)}
if sys.argv[1]=="play":
    out=[]
    for g in sys.argv[3].split(","):
        for s in range(int(sys.argv[4])):
            try: out.append(play(g,s,int(sys.argv[5])))
            except Exception as e: print("PLAY RAISED",g,"seed",s,type(e).__name__,e, [f"{f.filename.split('/src/')[-1]}:{f.lineno}" for f in traceback.extract_tb(e.__traceback__)][-5:],flush=True)
    json.dump(out,open(sys.argv[2],"w")); print("played",len(out),"moves",sum(len(x["log"]) for x in out))
else:
    from tests.table.another_process import again
    n=0
    for p in json.load(open(sys.argv[2])):
        try: w=again(p)
        except Exception as e: w=f"{p['setup']['game']} seed {p['setup']['seed']}: {type(e).__name__} {e}"
        n+=1
        if w: print("DIFFERS",w[:400],flush=True)
    print("replayed",n)
