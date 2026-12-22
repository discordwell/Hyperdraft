import sys,os,time,random,pathlib; TREE=os.environ["TREE"]; sys.path[:0]=[TREE]
from src.table import store
from src.ai.mtg.bot import Bot
from src.ai.mtg.port import PORT
kept=pathlib.Path("/tmp/ap2/kept"); ids=sorted({p.stem.split(".")[0] for p in kept.glob("**/*.json*")})
t=[]; what={}
for i in ids:
    got=store.load(i,kept)
    if not got: continue
    m=got[0]; g=m.game
    d=PORT.decision(g)
    if d is None: continue
    best=1e9
    for _ in range(2):
        bot=Bot(d.seat,"hard",random.Random(3)); t0=time.process_time(); a=bot.decide(g,d,PORT); best=min(best,time.process_time()-t0)
    t.append(best); k=what.setdefault(d.kind,[0,0]); k[0]+=1; k[1]+=best
print(TREE[-14:],len(t),"decisions",round(sum(t),2),"s",{k:(n,round(s,2)) for k,(n,s) in what.items()},flush=True)
