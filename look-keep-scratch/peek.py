from api import *
import re
ids=re.findall(r"/api/table/([0-9a-f]{16})", open("/tmp/look-keep-scratch/server.log").read()); 
i=ids[-1]; s,p=call("GET",f"/api/table/{i}"); print(i,p.get("game"),p.get("turn"),p.get("last"),p.get("over"),p.get("moving"),s)
