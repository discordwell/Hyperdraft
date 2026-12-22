import sys;sys.path.insert(0,"/tmp/look-draftdoor-scripts")
from c import *
from concurrent.futures import ThreadPoolExecutor as P
def page(run):
    s,p=http("GET",f"/api/draft/{run}"); return s,p
def edges(label,mk):
    code,run=new(); tool("sit",code=code,name="A"); draftall(code); s,p=page(run)
    mv=mk(p); r=tool("play",code=code,moves=mv); s,p=page(run)
    print("==",label,"|",r[:260].replace("\n"," / "),"| page",s,p.get("phase") if isinstance(p,dict) else p, p.get("deck",{}).get("lands") if isinstance(p,dict) else "")
    return code,run,p
def allspells(p): 
    d=list(p["deck"]["spells"]); out=[]
    for n in p["pool"]:
        if n in d: d.remove(n)
        else: out.append("in:"+n)
    return out+["lands:W0","begin"]
z=edges("42 spells no land",allspells)
print(tool("look",code=z[0])[:700])
e=edges("no spells, 40 W",lambda p:["out:"+n for n in p["deck"]["spells"]]+["lands:W40","begin"])
f=edges("223 cards",lambda p:["lands:W40 U40 B40 R40 G40","begin"])
# repeated / concurrent
code,run=new(); tool("sit",code=code,name="A"); 
t=tool("look",code=code); names=re.findall(r'"([^"]+)"',re.search(r"\[(.*?)\]",t[t.index("YOUR PICK"):])[1])
with P(8) as ex: rs=list(ex.map(lambda _:tool("play",code=code,moves=names)[:110].replace("\n"," / "),range(8)))
print("\n".join(rs)); print("made",page(run)[1]["picks"])
draftall(code)
with P(8) as ex: rs=list(ex.map(lambda _:tool("play",code=code,moves=["begin"])[:160].replace("\n"," / "),range(8)))
print("\n".join(rs)); s,p=page(run); print(p["phase"],p["matches"])
m=p["matches"][0]["match"]
for path,b in ((f"/api/draft/{run}/pick",{"cards":["x"],"made":21}),(f"/api/draft/{run}/deck",{"spells":[],"lands":{}}),(f"/api/draft/{run}/take",{"card":None}),(f"/api/draft/{run}/play",None),
   (f"/api/table/{m}/move",{"move":"x","at":0}),(f"/api/table/{m}/undo",{"at":0}),(f"/api/table/{m}/concede",{"at":0}),(f"/api/table/{m}/again",None),("/api/draft/..%2f..%2fx",None),("/api/draft/0123456789abcdef/play",None)):
    s,r=http("POST",path,b); print(path.split("/",3)[3][:40],s,str(r)[:120])
for c in ("../runs/"+run,run,m,"BCDF-2345\n","","....-....","ＡBCD-2345",code.lower()): print(repr(c),tool("wait" if c!=code.lower() else "handbook",code=c)[:90].replace("\n"," "))
print(tool("look",code=code)[:5000])
open("/tmp/look-draftdoor-data/m.txt","w").write(f"{code} {run} {m}")
