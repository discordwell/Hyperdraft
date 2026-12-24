import sys,subprocess,socket,time,os,tempfile,http.client,hashlib,json,shutil
from concurrent.futures import ThreadPoolExecutor
v=sys.argv[1]; s=socket.socket(); s.bind(("127.0.0.1",0)); port=s.getsockname()[1]; s.close()
t=tempfile.mkdtemp(prefix="look19-",dir="/tmp")
p=subprocess.Popen([sys.executable,"-m","uvicorn","src.server.main:socket_app","--port",str(port),"--log-level","error"],cwd=v,env={**os.environ,"HYPERDRAFT_TABLE_DIR":t},stdout=open(v+".srv","w"),stderr=subprocess.STDOUT)
def go(path,h={},m="GET"):
    c=http.client.HTTPConnection("127.0.0.1",port,timeout=120); c.putrequest(m,path)
    for k,x in (h.items() if isinstance(h,dict) else h): c.putheader(k,x)
    c.endheaders(); a=time.perf_counter(); r=c.getresponse(); b=r.read(); c.close(); return r.status,dict((k.lower(),x) for k,x in r.getheaders()),b,round(time.perf_counter()-a,3)
rss=lambda:int([l for l in open(f"/proc/{p.pid}/status") if "VmRSS" in l][0].split()[1])//1024
cpu=lambda:sum(map(int,open(f"/proc/{p.pid}/stat").read().rsplit(")",1)[1].split()[11:13]))/100
try:
    for _ in range(240):
        try: go("/api/health"); break
        except OSError: time.sleep(.5)
    time.sleep(3)
    print(v,"rss",rss()); c0=cpu(); a=time.time()
    with ThreadPoolExecutor(60) as x: rs=list(x.map(lambda _:go("/api/wiki/mtg/entries.json"),range(60)))
    print("cold 60 at once",round(time.time()-a,2),"s cpu",round(cpu()-c0,2),{r[0] for r in rs},len({r[2] for r in rs}),"rss",rss())
    c0=cpu(); a=time.time(); go("/api/wiki/hearthstone/entries.json"); print("cold one (hearthstone)",round(time.time()-a,2),"cpu",round(cpu()-c0,2))
    size=0
    for g in "mtg hearthstone pokemon yugioh cats clankers depths draft finance kindling minecraft scp".split():
        r=go(f"/api/wiki/{g}/entries.json"); size+=len(r[2]); tag=r[1].get("etag"); n=go(f"/api/wiki/{g}/entries.json",{"If-None-Match":tag or "x"}); print(g,r[0],len(r[2]),tag, tag==f'"{hashlib.md5(r[2]).hexdigest()}"',"304:",n[0],len(n[2]))
    print("all bytes",size,"rss",rss()); U="/api/wiki/mtg/entries.json"; T=go(U)[1].get("etag") or "x"
    other=go("/api/wiki/cats/entries.json")[1].get("etag") or "x"
    O={"Origin":"https://evil.example"}
    for name,h in {"plain":{},"origin":O,"origin+cookie":{**O,"Cookie":"a=b"},"304 origin":{**O,"If-None-Match":T},"304 origin+cookie":{**O,"Cookie":"a=b","If-None-Match":T},"weak":{"If-None-Match":"W/"+T},"zstd":{"If-None-Match":T[:-1]+'-zstd"'},"list":{"If-None-Match":'"a", '+T},"two headers":[("If-None-Match",T),("If-None-Match",'"a"')],"star":{"If-None-Match":"*"},"other game's tag":{"If-None-Match":other},"empty":{"If-None-Match":""},"quote":{"If-None-Match":'"'},"no quotes":{"If-None-Match":T.strip('"')},"bytes":{"If-None-Match":b"\xff\xfe\x80"},"60k":{"If-None-Match":'"'*60000},"300k":{"If-None-Match":"x"*300000},"range":{"Range":"bytes=0-3"}}.items():
        try: r=go(U,h); print(name,r[0],len(r[2]),{k:x for k,x in r[1].items() if k!="date"},r[3])
        except Exception as e: print(name,repr(e)[:90])
    for m in ("HEAD","POST","PUT","DELETE","OPTIONS"): r=go(U,{"If-None-Match":T},m); print(m,r[0],len(r[2]),r[1].get("allow"))
    before=rss()
    for g in ("MTG","mtg%00","..%2fmtg","%ff","x"*5000,"about","mtg%20","%0d%0aX-A:b"): r=go(f"/api/wiki/{g}/entries.json",{"If-None-Match":T}); print(g[:12],r[0],r[2][:50],r[1].get("etag"))
    for i in range(3000): go(f"/api/wiki/g{i}/entries.json",{"If-None-Match":f'"{i}"'})
    print("3000 unknown games rss",before,rss())
    for lab,h in(("200",{}),("304",{"If-None-Match":T})):
        c0=cpu(); a=time.time()
        with ThreadPoolExecutor(30) as x: rs=list(x.map(lambda _:go(U,h)[0],range(1500)))
        print("1500 x",lab,set(rs),round(time.time()-a,2),"s cpu",round(cpu()-c0,2),"rss",rss())
finally: p.terminate(); p.wait(); shutil.rmtree(t,ignore_errors=True)
