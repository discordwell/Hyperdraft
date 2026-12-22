from api import *
import re
evil=['["g","os","system"]','{"position":[[],["i","os"]]}','../../../../tmp/x','\u0000\ud800\n"},"position":null,"x":{"','x"]]],"guest":null}', "undo","fault:pwned","concede:0"]
# match ids / codes that try to choose a file
from urllib.parse import quote
for bad in ["../runs/x","..%2f..%2fetc%2fpasswd","0"*16+"%0a","0"*16+".json","%2e%2e","runs","AAAA-AAAA","0123456789ab/../../x","٠"*12, "0"*33]:
    for m,suf,b in (("GET","",None),("POST","/again",None),("POST","/move",{"move":"x","at":0})):
        s,r=call(m,"/api/table/"+(bad if "%" in bad else quote(bad))+suf,b); 
        if s not in (404,): print("table",repr(bad),m,suf,s,str(r)[:150])
    s,r=call("GET","/api/draft/"+(bad if "%" in bad else quote(bad)))
    if s!=404: print("draft",repr(bad),s,str(r)[:120])
for c in ["../../x","AAAA-AAAA\n","AAAA-AAAA/..","ßß-AAAA","x"*5000,"\u0000","AAAA-AAA\u0000"]:
    print("code",repr(c[:20]),tool("look",code=c))
# setup options
for body in ({"game":"cats","deck":evil[0]},{"game":"../cats"},{"game":"cats","deck":["g","os"]},{"game":"cats","level":evil[1]},{"game":"cats","options":{"run":"../../x","lists":[[1],[2]]}},
             {"game":"cats","seed":[1]},{"game":"cats","seed":True},{"game":"cats","seed":1.5},{"game":"cats","guest":"both"}):
    s,r=call("POST","/api/table",body); print("open",str(body)[:70],s,str(r)[:110] if s!=200 else json.load(open(f"{D}/{r['id']}.json"))["setup"])
# a guest
s,p=call("POST","/api/table",{"game":"hearthstone","seed":3,"guest":"foe"}); i=p["id"]; code=p["guest"]["code"]
for e in evil:
    print("sit",tool("sit",code=code,name=e)[0], "note",tool("note",code=code,text=e*200)[0]); rec=json.load(open(f"{D}/{i}.json"))
    assert set(rec["guest"])=={"code","name","notes","read"} and all(isinstance(rec["guest"][k],str) for k in("name","notes")), rec["guest"]
    assert e.strip()[:10] not in rec["position"], e
print("guest",{k:(v if k!="notes" else (len(v),v[:60])) for k,v in rec["guest"].items()})
# moves nobody listed
for e in evil+["fault:x","concede:1",""]:
    s,q=call("POST",f"/api/table/{i}/move",{"move":e,"at":p["last"]}); s2,q2=call("POST",f"/api/table/{i}/preview",{"move":e,"at":p["last"]})
    assert q.get("late") or q.get("refused"),(e,q.get("late"),q.get("refused")); assert q2.get("ok") is False
    print("play",tool("play",code=code,moves=[e],say=e)[1][:90].replace("\n"," | ")) if e in evil[:3] else tool("play",code=code,moves=[e],say=e)
print("log after:",json.load(open(f"{D}/{i}.json"))["log"])
print("dir:",sorted({re.sub(r"[0-9a-f]{16}","<id>",re.sub(r"[0-9A-Z]{4}-[0-9A-Z]{4}","<code>",f)) for f in os.listdir(D)}))
