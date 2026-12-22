import json,random,time,urllib.request,sys
B="http://localhost:8251/api/table"
def call(path,body=None):
    r=urllib.request.Request(B+path,data=None if body is None else json.dumps(body).encode(),headers={'content-type':'application/json'})
    return json.load(urllib.request.urlopen(r,timeout=60))
rng=random.Random(3); lv=sys.argv[1]
p=call("",{"game":"yugioh","level":lv,"seed":int(sys.argv[2])}); mid=p["id"] if "id" in p else p["match"]
print([k for k in p]); ws=[]; n=0; asked=0; sizes=[]
at=-1
while True:
    t=time.time()
    while not p.get("over") and not p.get("moves"):
        p=call(f"/{mid}?since={p['last']}&wait=20")
    ws.append(time.time()-t)
    if p.get("over") or n>200: break
    ms=[m for m in p["moves"] if not m["why_not"]]
    m=rng.choice(ms); at=p['last']
    pv=call(f"/{mid}/preview",{"move":m["id"],"at":at}); assert pv["ok"],pv
    sizes.append(len(json.dumps(p)))
    if m["kind"] in("answer","pass"): asked+=1
    p=call(f"/{mid}/move",{"move":m["id"],"at":at}); assert not p.get("refused") and not p.get("late"),(p.get("refused"),p.get("late")); n+=1
ws=[w for w in ws if w>.02]; ws.sort()
print(lv,p.get("over"),"moves",n,"asked",asked,"waits",len(ws),"median %.2f max %.2f"%(ws[len(ws)//2],ws[-1]),"page kb",max(sizes)//1000)
