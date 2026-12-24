import sys, os, json, tempfile, time
ver=sys.argv[1]; os.environ["HYPERDRAFT_TABLE_DIR"]=tempfile.mkdtemp(prefix="look19-",dir="/tmp")
root=os.path.expanduser(f"~/lab/look19/{ver}"); os.chdir(root); sys.path.insert(0,root)
import logging; logging.disable(logging.CRITICAL)
from src.server.main import app
from fastapi.testclient import TestClient
H={"content-type":"application/json"}
with TestClient(app, raise_server_exceptions=False) as c:
    d=c.post("/api/draft",json={"seed":1}).json()["id"]
    def go(n,p,b,h=H,m="POST"):
        b=b if isinstance(b,bytes) else json.dumps(b).encode(); t=time.perf_counter(); r=c.request(m,p,content=b,headers=h)
        print(ver,n,r.status_code,"sent",len(b),"got",len(r.content),round(time.perf_counter()-t,3),r.text[:200])
    D=f"/api/draft/{d}/deck"
    go("one 2MB key",D,{"spells":[],"lands":{"k"*2000000:"x"}})
    go("20 x 100k keys",D,{"spells":[],"lands":{str(i)+"k"*100000:"x" for i in range(20)}})
    go("surrogate key",D,b'{"spells":[],"lands":{"\\ud800":"x"}}')
    go("20000 lands",D,{"spells":[0]*60,"lands":{str(i):"x"*100 for i in range(20000)}})
    go("bytes",D,b"\xff\xfe",{"content-type":"text/plain"})
    go("bytes json","/api/table",b"\xff\xfe")
    go("bad json","/api/table",b'{"game": ')
    go("level","/api/draft",{"level":"x"*2000000})
    go("nan","/api/table",b'{"game":NaN}')
    go("null",D,b"null")
