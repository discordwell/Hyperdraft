import sys,os,subprocess;sys.path.insert(0,"/tmp/look-draftdoor-scripts")
from c import *
from concurrent.futures import ThreadPoolExecutor as P
pid=subprocess.check_output(["pgrep","-f","uvicorn src.server.main:socket_app --host 127.0.0.1 --port 8179"]).split()[-1].decode()
def st():
    rss=int(re.search(r"VmRSS:\s+(\d+)",open(f"/proc/{pid}/status").read())[1])/1024
    f=open(f"/proc/{pid}/stat").read().split(); cpu=(int(f[13])+int(f[14]))/100
    du=int(subprocess.check_output(["du","-sk","/tmp/look-draftdoor-data"]).split()[0]); return rss,cpu,du
def run(label,n,f,k=16):
    a=st();t=time.time()
    with P(k) as ex: r=list(ex.map(f,range(n)))
    b=st(); el=time.time()-t; print(f"{label}: n={n} {el:.1f}s {n/el:.0f}/s RSS +{b[0]-a[0]:.0f} MB ({(b[0]-a[0])*1024/n:.1f} KB each, now {b[0]:.0f}) cpu {(b[1]-a[1])*1000/n:.1f} ms each disk {(b[2]-a[2])/n:.1f} KB each",flush=True); return r
if __name__=="__main__":
    run("new_draft",3000,lambda i:tool("new_draft"))
    run("new_draft again",3000,lambda i:tool("new_draft"))
    run("new_match draft regular",300,lambda i:tool("new_match",game="draft",against="regular"))
    run("new_match draft person",600,lambda i:tool("new_match",game="draft",against="person"))
    run("new_match draft person again",600,lambda i:tool("new_match",game="draft",against="person"))
