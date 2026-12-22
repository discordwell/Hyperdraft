import json, urllib.request, urllib.error, sys, time, os
B="http://127.0.0.1:8178"
def call(m, p, body=None, t=120):
    r=urllib.request.Request(B+p, method=m, data=None if body is None else (body if isinstance(body,bytes) else json.dumps(body).encode()), headers={"content-type":"application/json","accept":"application/json, text/event-stream"})
    try:
        with urllib.request.urlopen(r, timeout=t) as x: return x.status, json.loads(x.read())
    except urllib.error.HTTPError as e:
        b=e.read()
        try: return e.code, json.loads(b)
        except Exception: return e.code, b[:300]
def tool(tool_, **a):
    s,r=call("POST","/mcp",{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":tool_,"arguments":a}})
    try: return r["result"].get("isError"), r["result"]["content"][0]["text"]
    except Exception: return s, r
D=os.environ.get("D","/tmp/look-keep-data")
def sizes(i):
    out={}
    for ext in ("json","steps","new"):
        p=f"{D}/{i}.{ext}"
        if os.path.exists(p): out[ext]=os.path.getsize(p)
    return out
