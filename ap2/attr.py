import sys,os,pathlib; TREE=os.environ["TREE"]; sys.path[:0]=[TREE]
from collections import Counter
import importlib; F=importlib.import_module("src.ai.core.fork")
from src.table import store
from src.ai.mtg.port import PORT
kept=pathlib.Path("/tmp/ap2/kept"); ids=sorted({p.stem.split(".")[0] for p in kept.glob("**/*.json*")})
c=Counter(); real=F._own_attributes
def own(func,ann):
    r=real(func,ann)
    if r: c[(func.__module__,func.__qualname__,tuple((k,str(v)[:60]) for k,v in r.items()))]+=1
    return r
F._own_attributes=own
g=store.load(ids[int(sys.argv[1])],kept)[0].game
c.clear(); F.fork(g)
print(sum(c.values())); [print(v,k) for k,v in c.most_common(6)]
