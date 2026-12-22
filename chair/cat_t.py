import sys,io,contextlib; sys.path.insert(0,".")
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.cats import registry as R
    from src.ai.cat_house.port import PORT
from collections import Counter
bad=Counter(); n=0
import random
for seed in range(400):
    r=random.Random(seed); a,b=r.choice(R.pairings())
    m=R.build_match(seed,a,b,R.BOTS["random"](seed,a),R.BOTS["random"](seed+1,b)); g=m.game
    while (d:=PORT.decision(g)) is not None:
        for act in PORT.legal(g,d):
            if act.disabled_reason: continue
            c=g.copied() if False else g.copy()
            res=PORT.apply(c,act); n+=1
            if not res.ok: bad[(act.id.split(":")[0],act.label,res.reason)]+=1
        PORT.apply(g,r.choice([x for x in PORT.legal(g,d) if not x.disabled_reason]))
print(n,bad.most_common(8))
