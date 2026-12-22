import sys; sys.path.insert(0,'.')
import os, tempfile, pathlib, subprocess
from fastapi import FastAPI
from starlette.testclient import TestClient
from src.server.client_pages import add_client_pages
d=pathlib.Path(tempfile.mkdtemp()); (d/"assets").mkdir(); (d/"index.html").write_text("P")
js=b"start();"*500; (d/"assets/a.js").write_bytes(js); (d/"assets/a.js.br").write_bytes(b"BROTLI"*50); (d/"assets/b.css").write_text("x"); (d/"assets/s.svg").write_text("<svg/>");(d/"assets/s.svg.br").write_bytes(b"BR")
(d/"assets/dir.br").mkdir(); (d/"assets/dir").write_text("q")
a=FastAPI(); add_client_pages(a,d)
c=TestClient(a,raise_server_exceptions=False)
def ask(p,m="GET",**h):
    with c.stream(m,p,headers=h) as r:
        body=b"".join(r.iter_raw())
        print(m,p,h,"->",r.status_code,len(body),{k:v for k,v in r.headers.items() if k in("content-type","content-encoding","vary","etag","content-length","cache-control","content-range")})
        return r
for e in ["br","gzip","br;q=0","br; q=0.000","br;q=abc","BR","*","identity","br;q=0.0;x","é"]: 
    try: ask("/assets/a.js",**{"accept-encoding":e.encode("latin-1")})
    except Exception as x: print(e,repr(x))
r=ask("/assets/a.js",**{"accept-encoding":"br"}); g=ask("/assets/a.js",**{"accept-encoding":"gzip"})
for et in (r,g):
  for e in ("br","gzip"): ask("/assets/a.js",**{"accept-encoding":e,"if-none-match":et.headers["etag"]})
ask("/assets/a.js",**{"accept-encoding":"gzip","if-modified-since":g.headers["last-modified"]})
ask("/assets/a.js","HEAD",**{"accept-encoding":"br"})
for rg in ["bytes=0-5","bytes=0-1,3-4","bytes=9999-","bytes=x","bytes="+",".join("0-" for _ in range(3000)),"bytes=5-1"]: ask("/assets/a.js",**{"accept-encoding":"br","range":rg}) if len(rg)<60 else print(len(rg),c.get("/assets/a.js",headers={"range":rg}).status_code)
for p in ["/assets/a.js.br","/assets/dir","/assets/dir.br","/assets/","/assets/%00","/assets/"+"a"*254+".js","/assets/"+"a"*253,"/assets/s.svg"]: ask(p,**{"accept-encoding":"br"})
