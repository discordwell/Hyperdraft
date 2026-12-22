import asyncio, httpx, sys, time, subprocess
B="http://127.0.0.1:%s"%sys.argv[1]
def rss(): return int(subprocess.run("ps -eo rss,args | grep 'port %s' | grep -v grep | sort -n | tail -1"%sys.argv[1],shell=True,capture_output=True,text=True).stdout.split()[0])//1024
async def main():
    async with httpx.AsyncClient(base_url=B,timeout=120) as c:
        g=[x["id"] for x in (await c.get("/api/table/games")).json()["games"]]
        for x in g:
            await c.post("/api/table",json={"game":x}); a=rss(); t=time.time()
            r=await asyncio.gather(*[c.post("/api/table",json={"game":x,"guest":"foe"}) for _ in range(60)])
            print(x,{q.status_code for q in r},"60 matches",round(time.time()-t,1),"s",a,"->",rss(),"MB",flush=True)
        r=await c.post("/api/table",json={"game":g[0],"seed":10**4000}); print("big seed",r.status_code,r.text[:80])
        r=await c.post("/api/table",json={"game":g[0],"deck":"x"*5_000_000}); print("long deck",r.status_code,len(r.content))
        m=(await c.post("/api/table",json={"game":g[0]})).json()["id"]
        for at in (-10**30,10**30,0): r=await c.post(f"/api/table/{m}/undo",json={"at":at}); print("undo",at if abs(at)<9 else "huge",r.status_code,r.json().get("late"))
asyncio.run(main())
