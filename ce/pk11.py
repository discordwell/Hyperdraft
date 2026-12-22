import json, os, sys; sys.path.insert(0, os.getcwd()); os.environ["HYPERDRAFT_STRICT"]="1"
from src.table.game import Setup; from src.table.match import Match, Stale
from tests.table.another_process import shown
p=[x for x in json.load(open("/tmp/ce_r1.json")) if x["setup"]["game"]=="pokemon" and x["setup"]["seed"]==11][0]
s=Setup(**{**p["setup"],"decks":tuple(p["setup"]["decks"])}); print(s, len(p["log"])); print(p["log"])
m=Match("0"*16,s)
for i,e in enumerate(p["log"]):
    try:
        if e=="undo": m.undo(m.mover)
        elif e.startswith("concede"): break
        else: m._again(e)
    except Stale as x:
        print("STALE at",i,e,x); print("legal now",[a.id for a in m.legal(m.mover)][:20], m.ask(m.mover)); break
n=shown(m)
for a,b in zip(p["shown"],n):
    if a!=b: print("first difference",a,b); break
print([ (s.by,s.label) for s in m.steps[-6:]]); print([x[:4] for x in p["shown"]][len(m.steps)-6:len(m.steps)+4])
