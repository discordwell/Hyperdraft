"""Do the things forks now share stay as they were? Card definitions and events of the log, over matches with previews and undo."""
import os, sys, random, collections, copy; sys.path.insert(0, os.getcwd()); os.environ["HYPERDRAFT_STRICT"]="1"
from src.table.match import Match; from src.table.game import Setup, table_game
from tests.table.test_match import _Random, enabled
import dataclasses
ds=[d.id for d in table_game("mtg").decks()]; c=collections.Counter(); ex=[]
def sig(x,depth=0):
    if dataclasses.is_dataclass(x) and depth<4: return type(x).__name__,tuple((k,sig(v,depth+1)) for k,v in sorted(vars(x).items()))
    if isinstance(x,dict): return tuple((str(k),sig(v,depth+1)) for k,v in x.items())
    if isinstance(x,(list,tuple)): return tuple(sig(v,depth+1) for v in x)
    if isinstance(x,(set,frozenset)): return tuple(sorted(map(repr,x)))
    if callable(x): return id(x)
    return repr(x) if isinstance(x,(int,str,float,bool,type(None))) or hasattr(x,"_value_") else type(x).__name__
defs={}
for seed in range(int(sys.argv[1]),int(sys.argv[2])):
    a,b=ds[seed%8],ds[(seed*3+1)%8]
    m=Match("0"*16,Setup("mtg",(a,b),seed%2,"regular",seed)); m.bots={p:_Random(seed) for p in m.bots}; rng=random.Random(seed); ev={}
    for i in range(60):
        while m.foe_step(): pass
        if m.ended: break
        for o in m.game.state.objects.values():
            d=o.card_def
            if d is not None and id(d) not in defs: defs[id(d)]=(d,sig(d))
        mv=rng.choice(enabled(m)); p=m.preview(mv.id); m.act(mv.id); c["moves"]+=1
        if p.get("sure") and p["board"]!=m.steps[-1].board: c["sure previews wrong"]+=1; ex.append(("preview",seed,i,mv.label,[k for k in p["board"] if p["board"][k]!=m.steps[-1].board.get(k)]))
        if m.undo_refusal is None and rng.random()<.3: m.undo()
        log=m.game.state.event_log
        for k in list(ev):
            e,s=ev[k]
            if sig(e)!=s: c["events changed after they were logged"]+=1; ex.append(("event",seed,i,str(e.type))); del ev[k]
        for e in log[-15:]: ev.setdefault(id(e),(e,sig(e)))
    for d,s in defs.values():
        if sig(d)!=s: c["card definitions changed"]+=1; ex.append(("def",d.name))
c["definitions"]=len(defs)
print(dict(c)); [print("  ",x) for x in ex[:12]]
