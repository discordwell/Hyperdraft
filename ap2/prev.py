"""Random person against a passer/random bot over my four decks: every previewed board against the one that came."""
import sys, os, random, gc, re
TREE=os.environ.get("TREE","~/wt/printed-mtg-2"); sys.path[:0]=[TREE]
from collections import Counter
from src.table.game import Setup
from src.table.match import Match
from tests.table.mtg_table import Passer
D=["azorius_simulacrum_netdeck","mono_red_netdeck","sc32_2026_02_03_4th_izzet_lessons_netdeck","jeskai_control_netdeck"]
O=D+["golgari_midrange_netdeck","sc64_2026_02_02_7th_ub_netdeck","sc32_2026_02_03_1st_mono_green_landfall_netdeck","simic_ouroboroid_netdeck"]
def diff(a,b,path=""):
    if isinstance(a,dict) and a.get("unsure"): return []
    if isinstance(a,dict) and isinstance(b,dict):
        return [x for k in sorted(set(a)|set(b),key=str) for x in diff(a.get(k,"-"),b.get(k,"-"),f"{path}/{k}")]
    if isinstance(a,list) and isinstance(b,list) and len(a)==len(b):
        return [x for i,(p,q) in enumerate(zip(a,b)) for x in diff(p,q,f"{path}[{i}]")]
    return [] if a==b else [f"{path}: shown {str(a)[:80]} came {str(b)[:80]}"]
c=Counter(); shown_n=Counter(); lo,hi=map(int,sys.argv[1].split("-"))
for s in range(lo,hi):
    rng=random.Random(s); a,b=D[s%4],O[(s//4)%8]
    m=Match(f"{s:016x}",Setup("mtg",(a,b),0,"regular",s)); m.bots={p:Passer([]) for p in m.bots}
    for _ in range(150):
        while m.foe_step(): pass
        if m.ended is not None: break
        ms=[x for x in m.legal() if not x.disabled_reason]
        w=[0.15 if x.kind=="pass" or x.label.startswith(("End turn","Go to")) else 1 for x in ms]
        mv=rng.choices(ms,w)[0]
        p=m.preview(mv.id); assert p["ok"],p
        n=len(m.steps); assert m.act(mv.id) is None
        if p["sure"]: got=m.steps[-1].board; kind="sure"
        else:
            while m.ended is None and m.now.mover not in (None,m.you) and m.game.stack.items and m.foe_step(): pass
            got=m.board(); kind="unsure"
        shown_n[kind]+=1
        ds=diff(p["board"],got)
        ds=[d for d in ds if not re.match(r"/(ask|log|cards|look|library|turn|step|active|stack|on_the_way)",d)] if kind=="unsure" else ds
        if ds:
            lab=re.sub(r"\(\d+ of \d+\)","",mv.label)
            c[f"{kind} | {lab[:90]} | {ds[0][:200]}"]+=1
    m=None; gc.collect()
print(dict(shown_n))
for k,v in c.most_common(60): print(v,k)
