import sys, os, json, tempfile, time, hashlib
ver=sys.argv[1]; os.environ["HYPERDRAFT_TABLE_DIR"]=tempfile.mkdtemp(prefix="look19-",dir="/tmp")
root=os.path.expanduser(f"~/lab/look19/{ver}"); os.chdir(root); sys.path.insert(0,root)
import logging; logging.disable(logging.CRITICAL)
from src.server.main import app
import src.server.main as m; assert m.__file__.startswith(root)
from fastapi import HTTPException, WebSocket
from fastapi.testclient import TestClient
from starlette.routing import Route
# probes: what the handlers do with statuses the site may raise
async def raises(request):
    c=int(request.path_params["c"]); raise HTTPException(c, detail="d", headers={"X-Kept":"1","Retry-After":"9","WWW-Authenticate":"Basic","Allow":"GET"})
app.router.routes.insert(0, Route("/zz/{c}", raises))
out={}
J={"content-type":"application/json"}
O={"origin":"https://evil.example"}
with TestClient(app, raise_server_exceptions=False, follow_redirects=False) as c:
    def go(name, method, url, **k):
        t=time.perf_counter()
        try: r=c.request(method,url,**k)
        except Exception as e: out[name]=["THROWS",repr(e)[:120]]; return
        h={k:v for k,v in r.headers.items() if k not in("date","last-modified","etag")}
        b=r.content
        out[name]=[r.status_code,h,len(b),b[:160].decode("utf8","replace"),round(time.perf_counter()-t,3)]
        return r
    for s in (204,205,304,400,401,403,404,405,410,429,503): go(f"probe {s}","GET",f"/zz/{s}",headers=O)
    for p in ("/api/card-art/none.png","/api/card-art/a.png","/api/card-art/..%2f..%2fx","/assets/none.js","/assets/a.js","/api/none","/api/none/","/api/table/","/api/table/games","/api/table/zz","/mcp","/roguelike/x","/roguelike/games.json","/roguelike/games.json/","/roguelike/x/runlog","/roguelike/x/ask","/api/pictures","/","/docs","/socket.io/x","/api/card-art","/assets"):
        for meth in ("GET","HEAD","POST","DELETE","OPTIONS"):
            go(f"{meth} {p}",meth,p,headers=O)
    go("preflight","OPTIONS","/api/table",headers={**O,"access-control-request-method":"POST"})
    et=c.get("/assets/a.js").headers.get("etag"); go("304","GET","/assets/a.js",headers={"if-none-match":et or ""})
    go("range","GET","/assets/a.js",headers={"range":"bytes=99-"})
    # every route, every method it takes, with odd bodies / params
    odd={"empty":b"","null":b"null","list":b"[]","str":b'"\\ud800"',"badjson":b"{","nan":b'{"game":NaN,"at":NaN,"move":Infinity,"seed":NaN,"level":NaN}',
         "sur":b'{"game":"\\ud800","deck":"\\ud800","move":["\\ud800"],"at":"\\ud800","level":["\\ud800"],"\\ud800":1}',
         "bytes":b'\xff\xfe',"deep":b'{"game":'+b'['*900+b']'*900+b'}',"deeper":b'{"game":'+b'['*50000+b']'*50000+b'}'}
    seen=set()
    def flat(rs):
        for r in rs:
            sub=getattr(r,"routes",None) or getattr(getattr(r,"original_router",None),"routes",None)
            yield r
    paths=app.openapi()["paths"]
    out["#paths"]=len(paths)
    import re
    for p,ms in paths.items():
        for meth in ms:
            if meth not in("post","put","patch","delete"): 
                go(f"{meth} {p} sur","GET",re.sub(r"\{[^}]*\}","%ED%A0%80",p),headers=O) if "{" in p else None
                go(f"{meth} {p} q","GET",re.sub(r"\{[^}]*\}","zz",p)+"?since=%ED%A0%80&wait=nan&limit=%ff&page=x&offset=1e999",headers=O)
                continue
            if "admin" in p and False: continue
            for n,b in odd.items():
                for ct in ("application/json","text/plain") if n in("bytes","sur") else ("application/json",):
                    go(f"{meth} {p} {n} {ct}",meth.upper(),re.sub(r"\{[^}]*\}","zz",p),content=b,headers={**O,"content-type":ct})
    big=json.dumps({"game":["x"*3000000],"deck":1,"at":0}).encode()
    go("big input","POST","/api/table",content=big,headers=J)
    big=json.dumps({"game":"x"*3000000}).encode(); go("big game","POST","/api/table",content=big,headers=J)
    big=json.dumps({"game":"scp","deck":"x"*3000000}).encode(); go("big deck","POST","/api/table",content=big,headers=J)
    big=b'{"game":["'+b'\\ud800'*500000+b'"]}'; go("big sur","POST","/api/table",content=big,headers=J)
    big=json.dumps({"cards":[0]*4,"made":"\u0000"*10,**{"x":1}}).encode()
    go("many errors","POST","/api/draft/zz/build",content=json.dumps({"spells":[0]*60,"lands":{str(i):"x"*100 for i in range(20000)}}).encode(),headers=J)
    x={**J,"x-forwarded-for":"9.9.9.9"}
    for i in range(602): r=c.post("/api/table",content=b'{"game":"no"}',headers={**x,**O})
    out["429"]=[r.status_code,dict(r.headers),r.text]
    # decks: every shape, all games
    from src.table.game import GAME_IDS, table_game
    for g in GAME_IDS:
        t=table_game(g); ds=[d.id for d in t.decks()]; f=t.first_match(); bad=[x for x in f if x not in ds]
        out[f"first {g}"]=[len(ds),bad]
        for a in (None,"","nobody"," ",f[0].upper(),f[0]+" ",f[0],f[1],"\0","../x"):
            for b in (None,"","nobody",f[0],f[1]):
                r=c.post("/api/table",json={"game":g,"deck":a,"foe_deck":b,"seed":4,"guest":"foe"})
                j=r.json() if r.status_code<500 else {}
                out[f"seat {g} {a!r} {b!r}"]=[r.status_code, {k:v["id"] for k,v in j["decks"].items()} if "decks" in j else j.get("detail")]
json.dump(out,open(os.path.expanduser(f"~/lab/look19/{ver}.json"),"w"),indent=1)
