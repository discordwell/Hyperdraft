import sys,os; sys.path.insert(0,os.environ.get("TREE","~/wt/mtg"))
import io,contextlib
with contextlib.redirect_stdout(io.StringIO()):
    from tests.table.mtg_table import *
m=table({"board": ["Hallowed Fountain"] * 8 + ["Mistrise Village", "Artist's Talent"], "hand": ["Consult the Star Charts"]*2}, {})
for w in ("Keep priority","Cast Consult","Mistrise Village: ","Let Mistrise","Cast Consult"):
    L=labels(m); print([l for l in L if "Stop" not in l and "Tap " not in l]); 
    if w=="PASS": w=next(a.label for a in m.legal() if a.kind=="pass")
    do(m,w)
print(m.faults[:1], m.steps[-1].label)
print([(i["name"],i["kind"],i["text"]) for i in m.board()["stack"]]); print([(s.by,s.kind,s.label) for s in m.steps])
