import json, urllib.request as u, sys
B="http://127.0.0.1:8311"
r=u.Request(B+"/api/table",data=json.dumps({"game":"minecraft","level":"regular","seed":int(sys.argv[1]),"deck":"compleated","foe_deck":"builder"}).encode(),headers={"Content-Type":"application/json"})
i=json.load(u.urlopen(r))["id"]; p=json.load(u.urlopen(B+f"/api/table/{i}?since=0"))
for m in p["moves"]:
    if m.get("source") and sys.argv[2] in m["label"]: print(m["id"], m.get("source"), m.get("targets"), m.get("place"), m["label"], m.get("why_not"))
