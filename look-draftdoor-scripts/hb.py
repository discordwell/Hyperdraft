import sys;sys.path.insert(0,"/tmp/look-draftdoor-scripts")
from c import *; from flood import st
from concurrent.futures import ThreadPoolExecutor as P
code,run=new(); tool("sit",code=code,name="x"); t=tool("look",code=code)
n=re.findall(r'"([^"]+)"',re.search(r"\[(.*?)\]",t[t.index("YOUR PICK"):])[1])[0]
w=next(n[i:i+3] for i in range(len(n)-2) if sum(n[i:i+3].lower() in l.lower().split("{")[0] for l in t.splitlines() if "{" in l)==1)
def q():
    b=time.time(); http("GET","/api/table/quiet"); return time.time()-b
codes=[new()[0] for _ in range(8)]
a=st(); b=time.time()
with P(9) as ex:
    fs=[ex.submit(tool,"try_moves",code=code,moves=[w]*8500) for _ in range(40)]
    time.sleep(.3); lag=[q() for _ in range(20)]
    r=[f.result() for f in fs]
c=st(); print(f"40 x try_moves 8500 names: {time.time()-b:.1f}s, cpu {(c[1]-a[1])/40*1000:.0f} ms each, answer {len(r[0])//1024} KB; other requests meanwhile {max(lag)*1000:.0f} ms at worst; late: {sum('Too many' in x for x in r)}")
draftall(code); a=st()
for _ in range(50): tool("look",code=code)
c=st(); print(f"look at the deck: cpu {(c[1]-a[1])/50*1000:.0f} ms each")
