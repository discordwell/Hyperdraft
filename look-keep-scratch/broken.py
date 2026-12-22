from api import *
import subprocess, shutil
def mk(g,guest=None):
    s,p=call("POST","/api/table",{"game":g,"seed":5,"guest":guest}); return p["id"],(p["guest"] or {}).get("code")
cases={}
def case(name,g="hearthstone",guest="foe"): cases[name]=(*mk(g,guest),)
names=["good","json empty","json half","json {}","json list","nul bytes","deep nesting","old: log only","old: moves only, no over","other game's setup","other game's position","position null","position half","position huge ref","position unknown tag","position infinite int","kind unknown","steps gone","steps half line in the middle","steps empty","steps of another match","setup deck gone","setup extra field","guest extra field","guest broken code file","ended field newer","binary not utf8","setup seat 7","position a dir"]
for n in names: case(n)
other,_=mk("cats","foe")
time.sleep(1.5); subprocess.run("pkill -f 'uvicorn.*8178'; sleep 1.5",shell=True)
R=lambda i: json.load(open(f"{D}/{i}.json"))
def W(i,r): open(f"{D}/{i}.json","w").write(r if isinstance(r,str) else json.dumps(r))
raw=lambda i: open(f"{D}/{i}.json").read()
def mod(n,fn): i=cases[n][0]; r=R(i); r["log"]=["zz"]; x=fn(r); W(i,r if x is None else x)
o=R(other); st=lambda i: f"{D}/{i}.steps"
W(cases["json empty"][0],""); W(cases["json half"][0],raw(cases["json half"][0])[:900]); W(cases["json {}"][0],"{}"); W(cases["json list"][0],"[1]"); W(cases["nul bytes"][0],"\0"*4096)
W(cases["deep nesting"][0],"["*200000)
def f(r):
    for k in list(r):
        if k not in ("id","setup","log","guest","faults","over"): del r[k]
    r["log"]=[]
mod("old: log only",f)
def f(r):
    for k in list(r):
        if k not in ("id","setup","guest"): del r[k]
    r["moves"]=[]
mod("old: moves only, no over",f)
mod("other game's setup",lambda r:r.update(setup={**r["setup"],"game":"cats"}))
mod("other game's position",lambda r:r.update(position=o["position"]))
mod("position null",lambda r:r.update(position=None))
mod("position half",lambda r:r.update(position=r["position"][:500]))
def pos(fn):
    def g(r): k,b=json.loads(r["position"]); r["position"]=json.dumps(fn(k,b))
    return g
mod("position huge ref",pos(lambda k,b:[k,["r",10**9]])); mod("position unknown tag",pos(lambda k,b:[k,["_class__",1]])); mod("position infinite int",pos(lambda k,b:[k,["l",*[1]*2_000_000]]))
mod("kind unknown",pos(lambda k,b:[[["os","system"]]+k[1:],b]))
mod("steps gone",lambda r:os.remove(st(r["id"]))); 
def f(r): L=open(st(r["id"])).read().split("\n"); L[0]=L[0][:50]; open(st(r["id"]),"w").write("\n".join(L))
mod("steps half line in the middle",f); mod("steps empty",lambda r:open(st(r["id"]),"w").close()); mod("steps of another match",lambda r:shutil.copy(st(other),st(r["id"])) and None)
mod("setup deck gone",lambda r:r["setup"].update(decks=["No such deck",r["setup"]["decks"][1]])); mod("setup extra field",lambda r:r["setup"].update(weather=1))
mod("guest extra field",lambda r:r["guest"].update(mood=1)); open(f"{D}/{cases['guest broken code file'][1]}.json","w").write('{"mat')
mod("ended field newer",lambda r:r.update(ended={"winner":None,"cause":"x","turns":1,"new":2})); open(f"{D}/{cases['binary not utf8'][0]}.json","wb").write(b"\xff\xfe{}")
mod("setup seat 7",lambda r:r["setup"].update(you=7)); os.remove(f"{D}/{cases['position a dir'][0]}.json"); os.mkdir(f"{D}/{cases['position a dir'][0]}.json")
subprocess.run(["/tmp/look-keep-scratch/restart.sh",os.environ.get("T","/tmp/look-keep"),D])
for n,(i,code) in cases.items():
    t=time.time(); s,r=call("GET",f"/api/table/{i}"); dt=time.time()-t; a,_=call("POST",f"/api/table/{i}/again"); g=tool("look",code=code)
    print(f"{n:30} GET {s} {dt:.1f}s {str(r.get('detail') if isinstance(r,dict) and s!=200 else ('' if s==200 else r))[:75]:75} again {a} | mcp {'ERR ' if g[0] else ''}{str(g[1])[:70]!r}")
json.dump({n:c[0] for n,c in cases.items()},open("cases.json","w"))
