"""claims.py GENDIR WINDIR: turns where the bot says the attack wins as things lie, and what the judge said"""
import sys
gen,wd=sys.argv[1:3]; sys.argv=['x']
from judge import *
from src.ai.mtg import win
import glob
ms={m["k"]:m for f in glob.glob(gen+"/?") for l in open(f) if l.startswith("{") for m in [json.loads(l)]}
S={(r["k"],r["T"]):r for f in glob.glob(wd+"/?") for l in open(f) if l.startswith("{") for r in [json.loads(l)] if "T" in r}
n=yes=0
for k,m in sorted(ms.items()):
    w=Watched(m["seed"],m["a"],m["b"]); at=0
    for T,s,i in m["turns"]:
        for aid in m["log"][at:i]: w.apply(aid)
        at=i; seat=w.seats[s]; b=bot(seat,"hard",1,False); n+=1
        with counted(Counter(1<<25)),uncollected():
            world=b._world(w.g); v,_=win.short(world,seat)
        if v<=0:
            r=S.get((k,T)); yes+=1; foe=P._other(world,seat); nb=sum(1 for u in C.snapshot_of(world,seat).units if u.seat==foe and u.can_block); na=len(_)
            if not (r and r.get("sure")) or nb>6 or na>6: print(k,T,"short",v,"attackers",na,"blockers",nb,"judge",r and {q:r.get(q) for q in ("sure","won","dry","best","m")})
    gc.collect()
print("turns",n,"claims",yes)
