import asyncio, httpx, sys, time, subprocess
B="http://127.0.0.1:%s"%sys.argv[1]
def rss(): return int(subprocess.run("ps -eo rss,args | grep 'port %s' | grep -v grep | sort -n | tail -1"%sys.argv[1],shell=True,capture_output=True,text=True).stdout.split()[0])//1024
async def main():
    async with httpx.AsyncClient(base_url=B,timeout=120,limits=httpx.Limits(max_connections=20)) as c:
        print("start",rss())
        for _ in range(4):
            r=await asyncio.gather(*[c.post("/api/match/create",json={"game_mode":"mtg"}) for _ in range(300)]); print("made 300",{q.status_code for q in r},rss(),"MB",flush=True)
asyncio.run(main())
