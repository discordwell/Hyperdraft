import sys,subprocess,socket,time,os,tempfile,http.client,json,shutil,threading
v="m"; s=socket.socket(); s.bind(("127.0.0.1",0)); port=s.getsockname()[1]; s.close()
t=tempfile.mkdtemp(prefix="look19-",dir="/tmp")
p=subprocess.Popen([sys.executable,"-m","uvicorn","src.server.main:socket_app","--port",str(port),"--log-level","error"],cwd=v,env={**os.environ,"HYPERDRAFT_TABLE_DIR":t},stdout=open("m.srv","w"),stderr=subprocess.STDOUT)
def go(path,b=None,to=120):
    c=http.client.HTTPConnection("127.0.0.1",port,timeout=to); a=time.perf_counter()
    try: c.request("POST" if b is not None else "GET",path,None if b is None else json.dumps(b),{"content-type":"application/json"}); r=c.getresponse(); d=r.read(); return r.status,json.loads(d),round(time.perf_counter()-a,2)
    except Exception as e: return "NONE",repr(e)[:60],round(time.perf_counter()-a,2)
    finally: c.close()
def ready():
    pg=go("/api/table",{"game":"mtg","seed":5})[1]
    for _ in range(60):
        if pg["turn"]=="you" and any(m["id"]=="hold" for m in pg["moves"]): return pg
        if pg["turn"]=="you": pg=go(f"/api/table/{pg['id']}/move",{"move":next(m["id"] for m in pg["moves"] if not m["why_not"]),"at":pg["last"]})[1]
        else: pg=go(f"/api/table/{pg['id']}?since={pg['last']}&wait=5")[1]
    raise SystemExit("never ready")
try:
    for _ in range(240):
        if go("/api/health",to=2)[0]==200: break
        time.sleep(.5)
    pg=ready(); U=f"/api/table/{pg['id']}"
    for n in (1,100,1000):
        r=go(U+"/preview",{"move":"\n".join(["hold"]*n),"at":pg["last"]}); print("preview",n,r[0],r[2],{k:r[1].get(k) for k in("ok","reason")})
    for n in (1,100,1000):
        r=go(U+"/move",{"move":"no such move","at":pg["last"],"line":["hold"]*n}); print("move line",n,r[0],r[2],{k:r[1].get(k) for k in("late","loses","refused")} if r[0]==200 else r[1])
    if len(sys.argv)>1:
        k=int(sys.argv[1]); ps=[ready() for _ in range(k)]; print("quiet: games",go("/api/table/games")[2],"health",go("/api/health")[2],flush=True)
        ts=[threading.Thread(target=go,args=(f"/api/table/{q['id']}/move",{"move":"x","at":q["last"],"line":["hold"]*4000},200)) for q in ps]
        [x.start() for x in ts]; time.sleep(2)
        print("while",k,"such requests of 32 kB run: games",go("/api/table/games",to=60),"health",go("/api/health",to=60)[2],flush=True)
finally: p.kill(); p.wait(); shutil.rmtree(t,ignore_errors=True)
