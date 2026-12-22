from api import *
from concurrent.futures import ThreadPoolExecutor
import subprocess
game=sys.argv[1]; n=int(sys.argv[2])
def rss(): 
    p=subprocess.run("pgrep -f 'uvicorn.*8178' | head -1",shell=True,capture_output=True,text=True).stdout.strip()
    return int(subprocess.run(["ps","-o","rss=","-p",p],capture_output=True,text=True).stdout)//1024
def one(i):
    s,p=call("POST","/api/table",{"game":game,"seed":i})
    return p["id"] if s==200 else (s,p)
r0=rss(); t=time.time()
with ThreadPoolExecutor(8) as ex: ids=list(ex.map(one,range(n)))
dt=time.time()-t; time.sleep(3)
ok=[i for i in ids if isinstance(i,str)]
tot=sum(sum(sizes(i).values()) for i in ok)
print(game, len(ok),"opened in %.1fs"%dt, "disk %.2f MB, %.1f KB each"%(tot/1e6,tot/1e3/max(1,len(ok))), "%.2f MB/s"%(tot/1e6/dt), "rss %d -> %d MB"%(r0,rss()))
