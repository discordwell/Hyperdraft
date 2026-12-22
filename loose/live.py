import asyncio, time, random, os, tempfile
os.environ["HYPERDRAFT_TABLE_DIR"]=tempfile.mkdtemp()
import httpx
from src.server.main import app
from src.server.routes import table as T
async def main():
    t=httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=t, base_url="http://t", timeout=60) as c:
        g=(await c.get("/api/table/games")).json(); print([(x["id"],len(x["decks"])) for x in g["games"]])
        for game in ("cats","hearthstone"):
            t0=time.time(); p=(await c.post("/api/table",json={"game":game,"seed":5})).json(); rng=random.Random(1); waits=[]; acts=0; seen=p["last"]
            while p["over"] is None and acts<60 and time.time()-t0<25:
                if p["turn"]!="you":
                    q=time.time(); p=(await c.get(f"/api/table/{p['id']}?since={seen}&wait=20")).json(); waits.append(time.time()-q); seen=p["last"]; continue
                m=rng.choice([m for m in p["moves"] if not m["why_not"]])
                if acts==4:
                    T._seated.clear(); p2=(await c.get(f"/api/table/{p['id']}")).json(); print("after restart same board:", p2["steps"][-1]["board"]==p["steps"][-1]["board"] if p["steps"] else None, p2["last"], p["last"])
                    seen=p2["last"]; p=p2
                p=(await c.post(f"/api/table/{p['id']}/move",json={"move":m["id"],"at":seen})).json(); assert not p["refused"] and not p["late"],p; acts+=1; seen=p["last"]
            print(game,"acts",acts,"steps",seen,"over",p["over"],"max wait %.2f"%max(waits or [0]),"%.1fs"%(time.time()-t0))
asyncio.run(main())
