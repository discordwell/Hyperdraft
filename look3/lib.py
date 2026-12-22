import json, time, threading, urllib.request, re
from concurrent.futures import ThreadPoolExecutor
U="http://127.0.0.1:8431"
def call(tool, t=90, **a):
    r=urllib.request.Request(U+"/mcp",json.dumps({"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":tool,"arguments":a}}).encode(),{"content-type":"application/json","accept":"application/json, text/event-stream"})
    b=time.time(); d=json.loads(urllib.request.urlopen(r,timeout=t).read())
    x=d.get("result") or d
    return time.time()-b, (x["content"][0]["text"] if "content" in x else json.dumps(x))
def http(path, body=None):
    r=urllib.request.Request(U+path,None if body is None else json.dumps(body).encode(),{"content-type":"application/json"})
    b=time.time(); d=json.loads(urllib.request.urlopen(r,timeout=90).read()); return time.time()-b,d
def new(game,against="regular",**k):
    t=call("new_match",game=game,against=against,**k)[1]; return re.search(r"code: (\S+)",t)[1], re.search(r"/play/(\w+)",t)[1]
def handles(t):
    return [l.split("  ")[0].strip() for l in t.split("YOUR MOVE")[1].splitlines()[1:] if l.strip() and "  " in l and l.split("  ")[0].strip()] if "YOUR MOVE" in t else []
