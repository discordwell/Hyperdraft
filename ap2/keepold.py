import sys, os, random, json, pathlib
TREE=os.environ["TREE"]; sys.path[:0]=[TREE]
from src.table import store
from src.table.game import Setup
from src.table.match import Match, Stale
from tests.table.test_match import walk, enabled, _Random
out=pathlib.Path("/tmp/ap2/kept"); out.mkdir(exist_ok=True)
D=["azorius_simulacrum_netdeck","mono_red_netdeck","sc32_2026_02_03_4th_izzet_lessons_netdeck","jeskai_control_netdeck","golgari_midrange_netdeck","sc64_2026_02_02_7th_ub_netdeck","sc32_2026_02_03_1st_mono_green_landfall_netdeck","simic_ouroboroid_netdeck"]
if sys.argv[1]=="play":
    n=0
    for i,a in enumerate(D):
        for j in range(3):
            b=D[(i+1+2*j)%8]; rng=random.Random(100*i+j)
            m=Match(f"{i:08x}{j:08x}", Setup("mtg",(a,b),0,"hard",i*10+j,guest=None)); m.bots={p:_Random(i*10+j) for p in m.bots}
            for part in range(4):
                walk(m,rng,25)
                m.id=f"{i:07x}{j:x}{part:08x}"
                if m.ended is not None: break
                store.save(m,out); n+=1
    print("saved",n)
else:
    from collections import Counter
    c=Counter(); ids=sorted(p.stem for p in out.glob("**/*.json*"))
    ids=sorted({i.split(".")[0] for i in ids})
    for i in ids:
        try:
            got=store.load(i,out)
            if got is None: c["none"]+=1; continue
            m,_=got
            how="replayed" if m.undo_refusal is None or "changed" not in str(m.undo_refusal) else "stood"
            m.bots={p:_Random(5) for p in m.bots}
            walk(m,random.Random(3),15); c[how+" and goes on"]+=1
        except Stale as e: c["STALE "+str(e)[:140]]+=1
    for k,v in c.most_common(): print(v,k)
