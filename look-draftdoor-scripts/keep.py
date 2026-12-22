import sys;sys.path.insert(0,"/tmp/look-draftdoor-scripts")
from c import *
code,run=new(against="regular"); tool("sit",code=code,name="Loser"); draftall(code); s,p=http("GET",f"/api/draft/{run}")
t=tool("play",code=code,moves=["out:"+n for n in p["deck"]["spells"]]+["lands:W40","begin"]); print(t[-900:])
for i in range(3):
    t=tool("play",code=code,moves=["keep"]); print("-----",i,t[:1500])
    print(http("GET",f"/api/draft/{run}")[1]["matches"])
