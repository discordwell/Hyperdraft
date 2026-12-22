import sys; sys.path.insert(0,'~/wt/mtg')
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.mtg import registry as R, worth as W
ids=list(R._decks())
for a,b in zip(ids[::2],ids[1::2]):
    m=R.build_match(1,a,b,R.BOTS["hard"](1,a),R.BOTS["hard"](1,b)); 
    for d,p in zip((a,b),m.bots): print(d[-24:],{k:round(v,2) for k,v in W.wants(m.game,p).items()})
