"""python http1.py port mode game[,game] level n_parallel seconds [delay]
modes: play (n matches at once per game, measures gaps), tabs (two clients on one match, random odd calls)"""
import asyncio, sys, time, random, json, collections
import httpx
port, mode, games, level, par, secs = sys.argv[1], sys.argv[2], sys.argv[3].split(","), sys.argv[4], int(sys.argv[5]), float(sys.argv[6])
delay = float(sys.argv[7]) if len(sys.argv)>7 else 0.0
B=f"http://127.0.0.1:{port}/api/table"
bad=[]; gaps=collections.defaultdict(list); turns=collections.defaultdict(list); done=collections.Counter(); small=[]
t0=time.time()
async def req(c, meth, path, **kw):
    await asyncio.sleep(delay/2)
    t=time.time()
    r=await c.request(meth, B+path, **kw)
    if r.status_code!=200: bad.append((path[-20:],r.status_code,r.text[:300], json.dumps(kw)[:200]))
    await asyncio.sleep(delay/2)
    return r.json() if r.status_code==200 else None
class View:
    def __init__(s, page): s.id=page["id"]; s.n=-1; s.page=None; s.steps=[]; s.take(page)
    def take(s,p, since=None):
        if p is None: return
        for st in p["steps"]:
            if st["n"]==s.n+1: s.steps.append(st["kind"]); s.n=st["n"]
            elif st["n"]>s.n+1: bad.append(("hole",s.id,s.n,st["n"]))
        s.page=p
async def play(c, game, rng, k):
    while time.time()-t0<secs:
        p=await req(c,"POST","",json={"game":game,"level":level,"seed":rng.getrandbits(30)})
        if not p: return
        v=View(p); foe_since=None; last=time.time()
        while v.page["over"] is None and time.time()-t0<secs:
            if v.page["turn"]=="you":
                if foe_since: turns[game].append(time.time()-foe_since); foe_since=None
                mv=[m for m in v.page["moves"] if not m["why_not"]]
                if not mv: bad.append(("no moves",game,v.id,v.n,v.page["turn"],v.page["moving"])); break
                m=rng.choice(mv)
                p=await req(c,"POST",f"/{v.id}/move",json={"move":m["id"],"at":v.n})
                if p and (p["refused"] or p["late"]): bad.append(("refused/late",game,v.id,m["label"],p["refused"],p["late"]))
                v.take(p); last=time.time()
            else:
                foe_since=foe_since or time.time(); n=v.n; t=time.time()
                p=await req(c,"GET",f"/{v.id}?since={v.n}&wait=20",timeout=60)
                v.take(p); now=time.time()
                if v.n>n or v.page["turn"]=="you": gaps[game].append(now-last); last=now
                if now-t>19: bad.append(("waited out",game,v.id,v.n,now-t))
        if v.page["over"]: done[game]+=1
        if v.page["over"] and v.page["over"]["broke"]: bad.append(("broke",game,v.id,v.page["over"]))
        if "fault" in v.steps: bad.append(("fault step",game,v.id))
async def tabs(c, game, rng, k):
    while time.time()-t0<secs:
        p=await req(c,"POST","",json={"game":game,"level":level,"seed":rng.getrandbits(30)})
        a=View(p); b=View(p)
        async def one(v, r):
            idle=time.time()
            while v.page["over"] is None and time.time()-t0<secs:
                x=r.random(); n=v.n
                mv=[m for m in v.page["moves"] if not m["why_not"]]
                if x<.45 and mv:
                    m=r.choice(mv); js={"move":m["id"],"at":v.n}
                    if r.random()<.4:
                        ps=await asyncio.gather(*[req(c,"POST",f"/{v.id}/move",json=js) for _ in range(2)])
                        if sum(1 for q in ps if q and not q["late"] and not q["refused"])>1: bad.append(("double made",game,v.id,m["id"]))
                        for q in sorted([q for q in ps if q], key=lambda q:q["last"]):
                            v.take(q)
                    else: v.take(await req(c,"POST",f"/{v.id}/move",json=js))
                elif x<.6: v.take(await req(c,"POST",f"/{v.id}/undo",json={"at":v.n}))
                elif x<.7 and mv: await req(c,"POST",f"/{v.id}/preview",json={"move":r.choice(mv)["id"],"at":v.n})
                elif x<.705: v.take(await req(c,"POST",f"/{v.id}/concede",json={"at":v.n}))
                else: v.take(await req(c,"GET",f"/{v.id}?since={v.n}&wait={r.choice([0,0,3])}",timeout=60))
                if v.n!=n: idle=time.time()
                if time.time()-idle>40: bad.append(("stuck",game,v.id,v.n,v.page["turn"],v.page["moving"],len(v.page["moves"]))); return
        await asyncio.gather(one(a,random.Random(rng.random())),one(b,random.Random(rng.random())))
        f=await req(c,"GET",f"/{a.id}?since=-1")
        if f and f["over"]: done[game]+=1
        if f and [s["n"] for s in f["steps"]]!=list(range(len(f["steps"]))): bad.append(("steps",a.id))
async def ping(c):
    while time.time()-t0<secs:
        t=time.time(); await c.get(B+"/games"); small.append(time.time()-t); await asyncio.sleep(.2)
async def main():
    async with httpx.AsyncClient(timeout=90, limits=httpx.Limits(max_connections=200)) as c:
        await c.get(B+"/games")
        fn={"play":play,"tabs":tabs}[mode]
        rs=await asyncio.gather(ping(c),*[fn(c,g,random.Random(f"{g}{i}"),i) for g in games for i in range(par)],return_exceptions=True)
        for r in rs:
            if isinstance(r,Exception): bad.append(("client",repr(r)[:300]))
def q(v): v=sorted(v); return dict(n=len(v),p50=round(v[len(v)//2],2),p95=round(v[int(len(v)*.95)],2),max=round(v[-1],2)) if v else None
asyncio.run(main())
print(mode,games,level,"x",par,"done",dict(done))
print("small requests",q(small))
for g in games: print(g,"gap",q(gaps[g]),"whole foe turn",q(turns[g]))
kinds=collections.Counter(b[0] if b[0] in("hole","no moves","refused/late","waited out","broke","fault step","double made","stuck","steps","client") else f"HTTP {b[1]}" for b in bad)
print("BAD",dict(kinds)); seen=collections.Counter()
for b in bad:
    if seen[str(b[0])[:8]]<4: print("  ",b); seen[str(b[0])[:8]]+=1
