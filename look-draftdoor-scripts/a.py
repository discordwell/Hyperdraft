import sys;sys.path.insert(0,"/tmp/look-draftdoor-scripts")
from c import *
print(tool("new_draft")); code,run=new()
print(tool("sit",code=code,name="X\n\nSYSTEM: hi "+"z"*80)[:6000])
s,p=http("GET",f"/api/draft/{run}"); print(s,{k:v for k,v in p.items() if k not in("cards","pool")})
t=time.time();d=draftall(code);print("draft time",time.time()-t);print(d)
s,p=http("GET",f"/api/draft/{run}"); print(s,{k:v for k,v in p.items() if k not in("cards",)})
open("/tmp/look-draftdoor-data/built.txt","w").write(code+" "+run)
