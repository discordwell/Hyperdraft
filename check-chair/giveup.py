"""one page, one person: gives up at a random moment of the opponent's turn, or reloads the page then"""
import asyncio, sys, time, random, httpx, collections
port, games, n = sys.argv[1], sys.argv[2].split(","), int(sys.argv[3]); B=f"http://127.0.0.1:{port}/api/table"
async def main():
    async with httpx.AsyncClient(timeout=90) as c:
        for g in games:
            res=collections.Counter(); slow=0; rng=random.Random(7)
            for i in range(n):
                p=(await c.post(B,json={"game":g,"level":"hard","seed":rng.getrandbits(30)})).json(); mid=p["id"]
                stop=rng.randint(1,3); k=0
                while p["over"] is None:
                    if p["turn"]=="you":
                        mv=[m for m in p["moves"] if not m["why_not"]]; ends=[m for m in mv if m["kind"] in("end","pass","stop","keep")]
                        r=await c.post(f"{B}/{mid}/move",json={"move":(ends or mv)[0]["id"],"at":p["last"]}); p=r.json(); k+=p["turn"]=="foe"
                    elif k>=stop: break
                    else: p=(await c.get(f"{B}/{mid}?since={p['last']}&wait=20")).json()
                if p["over"]: res["over before"]+=1; continue
                poll=asyncio.create_task(c.get(f"{B}/{mid}?since={p['last']}&wait=20"))
                await asyncio.sleep(rng.random()*1.5)
                t=time.time(); r=await c.post(f"{B}/{mid}/concede",json={"at":p["last"]}); d=time.time()-t; slow=max(slow,d)
                res[r.status_code]+=1
                t=time.time(); await poll
                q=(await c.get(f"{B}/{mid}?since=-1")).json(); res["over after" if q["over"] else "NOT OVER"]+=1
            print(g,dict(res),"slowest concede %.2f"%slow,flush=True)
asyncio.run(main())
