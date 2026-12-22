from api import *
import subprocess
s,p=call("POST","/api/table",{"game":"finance","seed":1}); i=p["id"]; time.sleep(.5)
subprocess.run(["pkill","-f","uvicorn.*8178"]); time.sleep(1.5)
f=f"{D}/{i}.json"; b=open(f).read(); open(f,"w").write(b[:900]); old=time.time()-2*86400; os.utime(f"{D}/{i}.steps",(old,old))
subprocess.run(["/tmp/look-keep-scratch/restart.sh","/tmp/look-keep",D])
print("asking for the broken one:",call("GET",f"/api/table/{i}")); print("others opening:",[call("POST","/api/table",{"game":"finance","seed":k})[0] for k in range(3)])
