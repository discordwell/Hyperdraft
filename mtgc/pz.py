import sys; sys.path.insert(0,"~/wt/mtg-control")
from tests.ai.mtg.test_bot_puzzles import *
from src.ai.mtg import bot as BB
from dataclasses import replace
H=BB.TIERS["hard"]; import collections
for p in POSITIONS:
    out=[]
    for w in (0,3):
        BB.TIERS["hard"]=replace(H,worlds=w); c=collections.Counter()
        for s in range(1 if w==0 else 5):
            b,a,n,sec=first_action(p,"hard",s); c[("ok " if passes(p,b,n) else "NO ")+a.label[:40]]+=1
        out.append(dict(c))
    if any(k.startswith("NO") for o in out for k in o): print(p["id"],"JUDGEMENT" if p["id"] in JUDGEMENT else "",out,flush=True)
