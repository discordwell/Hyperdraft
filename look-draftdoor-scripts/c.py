import json,time,re,urllib.request,urllib.error
B="http://127.0.0.1:8179"
def http(method,path,body=None,headers=None):
    r=urllib.request.Request(B+path,method=method,data=None if body is None else json.dumps(body).encode(),headers={"content-type":"application/json","accept":"application/json, text/event-stream","user-agent":"curl",**(headers or {})})
    try:
        with urllib.request.urlopen(r,timeout=90) as f: return f.status,json.loads(f.read() or b"null")
    except urllib.error.HTTPError as e:
        t=e.read().decode()
        try:t=json.loads(t)
        except Exception:pass
        return e.code,t
def tool(tool_,**a):
    s,j=http("POST","/mcp",{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":tool_,"arguments":a}})
    if s!=200 or "result" not in j: return f"[HTTP {s}] {j}"
    r=j["result"]; t="\n".join(c.get("text","") for c in r["content"])
    return ("[ERR] " if r.get("isError") else "")+t
def new(**k):
    t=tool("new_draft",**k); return re.search(r"code: (\S+)",t)[1],re.search(r"run/(\w+)",t)[1]
def draftall(code):
    t=tool("look",code=code)
    while "YOUR PICK" in t:
        m=re.search(r"`play` with (?:their names, for instance|its name:) \[(.*?)\]",t)
        t=tool("play",code=code,moves=re.findall(r'"([^"]+)"',m[1]))
    return t
