import random
from collections import Counter
from src.ai.cat_house.port import PORT
from src.ai.cats import registry as R
from src.ai.core.bench import RandomLegal
seen=Counter()
for s in range(3000):
    rng=random.Random(s); a,b=rng.choice(R.pairings())
    m=R.build_match(s,a,b,R.BOTS["random"](s,a),R.BOTS["random"](s,b)); g=m.game
    while (d:=PORT.decision(g)):
        ms=PORT.legal(g,d)
        if d.kind=="choice":
            for x in ms: seen[x.label]+=1
        PORT.apply(g,rng.choice(ms))
for l in sorted(seen,key=len)[-14:]: print(len(l),l,seen[l])
