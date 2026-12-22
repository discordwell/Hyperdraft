import sys,os,time,random,pathlib,json; TREE=os.environ["TREE"]; sys.path[:0]=[TREE]
from src.table import store
from src.ai.mtg.bot import Bot
from src.ai.mtg.port import PORT
import cProfile,pstats
kept=pathlib.Path("/tmp/ap2/kept"); ids=sorted({p.stem.split(".")[0] for p in kept.glob("**/*.json*")})
pr=cProfile.Profile(); R={}
for i in ids:
    got=store.load(i,kept)
    if not got: continue
    g=got[0].game; d=PORT.decision(g)
    if d is None: continue
    bot=Bot(d.seat,"hard",random.Random(3)); pr.enable(); a=bot.decide(g,d,PORT); pr.disable(); R[i]=(bot.spent,a.id,d.kind)
json.dump(R,open(sys.argv[1]+".json","w")); st=pstats.Stats(pr); st.dump_stats(sys.argv[1]+".prof"); print(TREE[-10:],st.total_calls,sum(v[0] for v in R.values()))
