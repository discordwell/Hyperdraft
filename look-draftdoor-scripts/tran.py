import sys,os,subprocess;sys.path.insert(0,"/tmp/look-draftdoor-scripts")
from c import *
D="/tmp/look-draftdoor-data/"
def restart():
    pid=open(D+"pid").read().strip(); os.kill(int(pid),15); time.sleep(4); subprocess.run(["bash","/tmp/look-draftdoor-scripts/up.sh"])
code,run=new(against="regular"); tool("sit",code=code,name="T"); draftall(code); tool("play",code=code,moves=["begin"]); print(tool("play",code=code,moves=['["keep"]'])[:30])
m=http("GET",f"/api/draft/{run}")[1]["matches"]; print("before",m)
restart(); f=D+m[0]["match"]+".json"
os.chmod(f,0); print("page while the match cannot be read:",http("GET",f"/api/draft/{run}")[1].get("phase")); os.chmod(f,0o644)
p=http("GET",f"/api/draft/{run}")[1]; print("after, file fine again:",p["phase"],p["matches"]); print("AI:",tool("wait",code=code)[-0:][:80].replace("\n"," "))
# code file unreadable once while a match is saved
tool("play",code=code,moves=["begin"]); cf=D+code+".json"; print("code file",open(cf).read()); os.chmod(cf,0)
mm=http("GET",f"/api/draft/{run}")[1]["matches"][-1]["match"]
import threading
# seat is held in memory: the save after a move reads the code file
s=http("GET",f"/api/table/{mm}")[0]; print("table",s)
os.chmod(cf,0o644); print("code file",open(cf).read())
