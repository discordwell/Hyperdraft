import sys; sys.path.insert(0,'~/wt/door')
import collections
from src.table.game import GAME_IDS, table_game, Setup
from src.table.match import Match
for g in GAME_IDS:
    r=table_game(g)
    if not r: continue
    ids=[d.id for d in r.decks()]; a,b=r.first_match()
    if r.seat_for(a)==1: a,b=b,a
    maps=collections.defaultdict(set); cnt=collections.Counter()
    try:
        for seed in range(12):
            m=Match("a"*16,Setup(g,(a,b),0,"regular",seed))
            for k,c in m.board()["cards"].items():
                if c.get("name"): maps[k].add(c["name"]); cnt[k]+=1
    except Exception as e: print(g,"ERR",repr(e)[:200]); continue
    multi=[k for k in maps if cnt[k]>2]
    print(g,"ids seen >2:",len(multi),"always same card:",sum(len(maps[k])==1 for k in multi), [ (k,sorted(maps[k])[:3]) for k in multi[:3]])
