import sys;sys.path.insert(0,"/tmp/look-draftdoor-scripts")
from c import *
code,run=new(against="regular"); tool("sit",code=code,name="Loser"); draftall(code); s,p=http("GET",f"/api/draft/{run}")
T0=time.time()
def say(*a): print(f"{time.time()-T0:.0f}s",*a,flush=True)
t=tool("play",code=code,moves=["out:"+n for n in p["deck"]["spells"]]+["lands:W40","begin"])
n=0; last=""
while n<150:
    n+=1
    if "The draft is over" in t: say("OVER",t[-900:]); break
    if "YOUR DECK" in t: say("DECK",t[-1500:][:700]); t=tool("play",code=code,moves=["begin"]); continue
    if "YOUR CARD" in t: say("CARD",t[-900:]); t=tool("play",code=code,moves=["none"]); continue
    if "YOUR MOVE" in t:
        q=t[t.index("YOUR MOVE"):]; h=re.findall(r'^\["([^"]+)"',q,re.M)
        mv=next((x for x in h if x in("keep","pass","end","end_turn","done")),h[-1] if h else "pass")
        if n<6: say(h[:12],"->",mv)
        t=tool("play",code=code,moves=[mv]); continue
    if t==last: time.sleep(1)
    last=t; t=tool("wait",code=code)
say("calls",n); print("wait after:",tool("wait",code=code)[:200]); print("play after:",tool("play",code=code,moves=["begin"])[:200]); print("sit after:",tool("sit",code=code,name="Z")[-200:]); print("try after:",tool("try_moves",code=code,moves=["x"])[:200])
s,p=http("GET",f"/api/draft/{run}");print(p["phase"],p["matches"],p["others"],p["table"])
