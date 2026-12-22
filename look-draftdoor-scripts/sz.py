import sys,glob,os;sys.path.insert(0,"/tmp/look-draftdoor-scripts")
from c import *
for g in [x["id"] for x in http("GET","/api/table/games")[1]["games"]]:
    i=http("POST","/api/table",{"game":g})[1]["id"]; time.sleep(1.5); print(g,round(sum(os.path.getsize(f) for f in glob.glob(f"/tmp/look-draftdoor-data/{i}.*"))/1024),"KB",end="; ")
