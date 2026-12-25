import random,time,sys
sys.path.insert(0,'.')
from tests.table.matches import begin, enabled, theirs
for game in ("cats","finance","hearthstone","kindling"):
    for seed in range(8):
        t=time.time(); match, rng = begin(game, seed), random.Random(seed); hits=[];n=0
        while not match.ended and n<150:
            theirs(match)
            m=[a.id for a in enabled(match)]
            if m:
                n+=1
                if all(match.ahead([a])["lost"] for a in m[:1]) and all(match.ahead([a])["lost"] for a in m): hits.append((n,len(m)))
                match.act(rng.choice(m))
        print(game,seed,n,hits,round(time.time()-t,1),match.ended and match.ended.label[:60] if match.ended and hasattr(match.ended,'label') else match.ended,flush=True)
