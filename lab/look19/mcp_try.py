import sys, os, json, tempfile
ver=sys.argv[1]; os.environ["HYPERDRAFT_TABLE_DIR"]=tempfile.mkdtemp(prefix="look19-",dir="/tmp")
root=os.path.expanduser(f"~/lab/look19/{ver}"); os.chdir(root); sys.path.insert(0,root)
import logging; logging.disable(logging.CRITICAL)
from src.server.main import app
from fastapi.testclient import TestClient
H={"content-type":"application/json","accept":"application/json, text/event-stream"}
with TestClient(app, raise_server_exceptions=False) as c:
    for a in ({"game":"scp","deck":"nobody"},{"game":"scp","deck":"\ud800"},{"game":"\ud800"},{"game":"x"*5000},{"game":"scp","deck":"y"*5000},{"game":"scp","against":"\ud800"},{"game":"scp","deck":"graves","their_deck":""},{"game":"minecraft","deck":"","their_deck":"nobody"}):
        r=c.post("/mcp",content=json.dumps({"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"new_match","arguments":a}}).encode(),headers=H)
        print(ver,str(a)[:60],r.status_code,len(r.content),r.text[:230])
    r=c.post("/api/table",content=b"\xff\xfe",headers={"content-type":"text/plain"}); print(ver,"bytes",r.status_code,r.text)
    d=c.post("/api/draft",json={"seed":1}).json()["id"]
    r=c.post(f"/api/draft/{d}/deck",content=json.dumps({"spells":[0]*60,"lands":{str(i):"x"*100 for i in range(20000)}}).encode(),headers=H); print(ver,"amplify",r.status_code,len(r.content),r.elapsed)
