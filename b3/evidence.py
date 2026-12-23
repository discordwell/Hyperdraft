import os,sys,time,random
sys.path.insert(0, os.getcwd())
from src.ai.mtg import port as P
from src.ai.mtg.bot import Bot
from tests.table.mtg_table import lay
lands, cheap = int(sys.argv[1]), int(sys.argv[2])
g, you, foe = lay({"board": ["Forest"]*4+["Grizzly Bears"]*3}, {"board": ["Swamp"]*4+["Forest"]*3, "hand": ["Analyze the Pollen"], "graveyard": ["Swamp"]*lands+["Badgermole Cub"]*cheap}, active="foe")
d = P.PORT.decision(g)
for a in P.PORT.legal(g, d): print(d.kind, a.id, a.label)
P.PORT.apply(g, next(a for a in P.PORT.legal(g,d) if "additional" in a.id))
for _ in range(4):
    d = P.PORT.decision(g)
    t=time.process_time(); l=P.PORT.legal(g,d); print(d.kind, len(l), [a.label for a in l[:4]], round(time.process_time()-t,2), "s list", flush=True)
    b=Bot(foe,"hard",random.Random(1)); t=time.process_time(); a=b.decide(g,d,P.PORT); print("  bot", a.id[:100], round(time.process_time()-t,2))
    if d.seat!=foe or g.stack.is_empty() and d.kind=="main": break
    want = next((x for x in l if "vidence" in x.label), a)
    r=P.PORT.apply(g, want); print("  made", want.label or want.id[:60], r.ok, r.reason)
