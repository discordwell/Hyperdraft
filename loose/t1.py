import os,sys
os.environ["HYPERDRAFT_STRICT"]="1"
sys.path.insert(0,'~/wt/printed-mtg-1')
from tests.table.mtg_table import *
m=table({"board":["Swamp"]*8,"hand":["Unholy Annex","Unholy Annex"]},{})
print(labels(m))
b=m.board(); print({k:v for k,v in b["cards"][b["you"]["hand"][0]].items() if k!="text"})
mv=[a for a in m.legal() if "Ritual" in a.label][0]; print(mv)
p=m.preview(mv.id); print(p.keys()); nb=p["board"]; print([nb["cards"][i]["name"] for i in nb["you"]["creatures"]+nb["you"]["others"]])
do(m,"Cast Ritual Chamber"); print([ (s.kind,s.label) for s in m.steps])
b=m.board(); print([(b["cards"][i]["name"],b["cards"][i].get("value"),b["cards"][i].get("room")) for i in b["you"]["creatures"]+b["you"]["others"]])
print(labels(m))
do(m,"Ritual Chamber: "); print([ (s.kind,s.label) for s in m.steps][-3:]); print(labels(m), names(m,"you","others"), names(m,"you","creatures"))
