"""A server just started: everything asked for at the same moment, three times over, on fresh servers."""
import subprocess, sys, os, time, json, urllib.request, urllib.error, threading, collections
port=8184
paths=["/api/cards?limit=5","/api/cards/sets","/api/sets","/api/decks","/api/deckbuilder/decks","/api/table/games","/api/health"]
games="cats hearthstone mtg yugioh depths scp clankers pokemon finance minecraft kindling".split()
def call(p,b=None):
    r=urllib.request.Request(f"http://127.0.0.1:{port}{p}",None if b is None else json.dumps(b).encode(),{"Content-Type":"application/json"}); t=time.time()
    try:
        with urllib.request.urlopen(r,timeout=100) as a: s=a.status; a.read()
    except urllib.error.HTTPError as e: s=(e.code,e.read()[:120].decode())
    except Exception as e: s=repr(e)
    res.append((p,b and b["game"],s,round(time.time()-t,1)))
for go in range(3):
    env={**os.environ,"HYPERDRAFT_TABLE_DIR":"/tmp/hd-table-8184"}
    srv=subprocess.Popen([sys.executable,"-m","uvicorn","src.server.main:socket_app","--port",str(port),"--log-level","warning"],env=env,stdout=open("/tmp/cold.log","w"),stderr=subprocess.STDOUT)
    t0=time.time()
    while True:
        try: urllib.request.urlopen(f"http://127.0.0.1:{port}/api/openapi.json",timeout=2); break
        except urllib.error.HTTPError: break
        except Exception: time.sleep(.05)
        if time.time()-t0>60: break
    print("up after",round(time.time()-t0,1)); res=[]
    if go==0:
        try: print([p for p in json.load(urllib.request.urlopen(f"http://127.0.0.1:{port}/openapi.json"))["paths"] if "card" in p or "deck" in p or "sets" in p][:30])
        except Exception as e: print("openapi",e)
    ts=[threading.Thread(target=call,args=(p,)) for p in paths*2]+[threading.Thread(target=call,args=("/api/table",{"game":g,"level":"regular"})) for g in games*2]
    [t.start() for t in ts]; [t.join() for t in ts]
    bad=[r for r in res if r[2]!=200]; print("not 200:",sorted(set(map(str,bad)))[:14]); print("slowest",sorted(res,key=lambda r:-r[3])[:5])
    srv.terminate(); srv.wait()
os.system("grep -i 'error\\|Traceback' /tmp/cold.log | sort | uniq -c | head")
