import sys, time, random
sys.path[:0]=['.','scripts/cube','scripts/table']
from collections import Counter
from src.ai.draft import quick
from src.ai.draft.port import SEATS, DraftGame, HAND
from src.engine import draft_core as D
from play import drafted, whole
seen=Counter(); times=[]; ex=Counter()
for seed in range(300):
    dice=random.Random(seed)
    lists=[whole(n,l) for n,l,_ in drafted(seed,14,2,1.0,("regular",))][:2]
    g=D.new_game((lists[0],lists[1]),seed); g.log=None
    while g.over is None and g.turn<60:
        a=g.ask
        if a.kind in ("choice","target"):
            game=DraftGame(D.clone(g),(a.seat,),[])
            t=time.perf_counter(); moves=HAND.legal(game,HAND.decision(game)); times.append(time.perf_counter()-t)
            c={m.chance for m in moves if m.targets and m.targets[0] in (*g.bf,*SEATS)}
            if c: 
                k=(len(c)>1 and 'mixed') or c.pop()
                seen[k]+=1
                if k is not False: ex[(a.prompt, g.obj[a.source].card.name if a.source in g.obj else a.source, g.active==a.seat)]+=1
        D.apply(g,quick.move(g,dice))
times.sort()
print(seen, len(times), "ms median %.2f 99%% %.2f max %.2f"%(times[len(times)//2]*1e3,times[int(len(times)*.99)]*1e3,times[-1]*1e3))
for k,v in ex.most_common(20): print(v,k)
