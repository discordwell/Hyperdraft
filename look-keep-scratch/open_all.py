from api import *
s,g=call("GET","/api/table/games")
for x in g["games"]:
    t=time.time(); s,p=call("POST","/api/table",{"game":x["id"],"seed":7}); dt=time.time()-t
    t=time.time(); s2,p2=call("POST","/api/table",{"game":x["id"],"seed":8}); d2=time.time()-t
    print(x["id"], s, s2, "first %.2fs second %.2fs"%(dt,d2), sizes(p2["id"]) if s2==200 else p2)
