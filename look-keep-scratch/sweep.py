from api import *
import subprocess, shutil
c=json.load(open("cases.json")); T="/tmp/look-keep"
old=time.time()-2*86400
def restart(): subprocess.run(["/tmp/look-keep-scratch/restart.sh",T,D])
def opens(n=4):
    out=[]
    for k in range(n):
        t=time.time(); s,p=call("POST","/api/table",{"game":"finance","seed":k},t=600); out.append((s,round(time.time()-t,2)))
    return out
for what in ("json half","json {}"):
    subprocess.run("pkill -f 'uvicorn.*8178'; sleep 1.5",shell=True)
    f=f"{D}/{c[what][0]}.steps" if isinstance(c[what],list) else f"{D}/{c[what]}.steps"
    was=os.path.getmtime(f); os.utime(f,(old,old)); restart()
    print("one broken file a day old:",what,opens()); os.utime(f,(was,was))
# a finished match that should be swept beside a broken one
# many unfinished matches a day old
subprocess.run("pkill -f 'uvicorn.*8178'; sleep 1.5",shell=True); restart()
s,p=call("POST","/api/table",{"game":"mtg","seed":1}); i=p["id"]; time.sleep(1)
D2="/tmp/look-keep-scratch/many"; os.makedirs(D2,exist_ok=True)
for n in range(5000):
    k="%016x"%n; shutil.copy(f"{D}/{i}.json",f"{D2}/{k}.json"); shutil.copy(f"{D}/{i}.steps",f"{D2}/{k}.steps"); os.utime(f"{D2}/{k}.steps",(old,old))
subprocess.run(["/tmp/look-keep-scratch/restart.sh",T,D2]); D3=D; print("5000 unfinished mtg matches a day old, first opening of the hour:",opens())
