from base import *
import asyncio, logging
logging.basicConfig(level=logging.ERROR)
import httpx
from fastapi import FastAPI
from src.server import guests
from src.server.routes import table
app=FastAPI(); app.include_router(table.router,prefix="/api"); guests.add_guests(app)
async def call(c,tool,raw=None,**args):
    body=raw if raw is not None else json.dumps({"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":tool,"arguments":args}})
    t=time.time()
    r=await c.post("/mcp",content=body.encode("utf-8","surrogatepass"),headers={"content-type":"application/json","accept":"application/json, text/event-stream"},timeout=70)
    d=round(time.time()-t,2)
    try: j=r.json(); txt=j["result"]["content"][0]["text"] if "result" in j else json.dumps(j)
    except Exception as e: txt="HTTP %s %r"%(r.status_code,r.text[:300])
    return d,txt
async def person_step(c,mid,want):
    p=(await c.get(f"/api/table/{mid}")).json()
    if p["turn"]!="you": return None,p
    mv=[m for m in p["moves"] if not m["why_not"]]
    m=want(p,mv)
    if m is None: return None,p
    r=await c.post(f"/api/table/{mid}/move",json={"move":m["id"],"at":p["last"]})
    return m,r.json()
async def main():
    async with guests.running():
        async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app,raise_app_exceptions=False),base_url="http://t") as c:
            found=0
            for seed in range(40):
                if found>=6: break
                seated=await table.seat(table.Open(game="depths",level="regular",guest="foe",seed=seed,deck=DECKS[seed%4],foe_deck=DECKS[(seed+1)%4]))
                code=seated.guest.guest.code; mid=seated.match.id; m=seated.match; r=random.Random(seed)
                m_guest=m.guest; table_seed=0
                # play directly until the guest has a shot that somebody may answer
                for _ in range(120):
                    if m.ended: break
                    if m.mover==m_guest:
                        fires=[a for a in m.legal(m_guest) if a.kind=="fire" and not a.disabled_reason]
                        hit=None
                        for a in fires:
                            w=m.game.copied(); PORT.apply(w,a)
                            if w.sea.shot is not None: hit=a;break
                        if hit:
                            found+=1; await seated.save()
                            evil=["\ud800x"+"\u202e"+"A"*3000,"<b>\x00\x1b[31m","end"]
                            async def person(kind):
                                await asyncio.sleep(.5)
                                for _ in range(6):
                                    got,_p=await person_step(c,mid,lambda p,mv:next((x for x in mv if x["kind"]==kind),None) or next((x for x in mv if x["kind"] in("look","let")),None) if p["ask"]=="block" else None)
                                    if got is None: break
                            kind="guard" if found%2 else "let"
                            guests._second_look=None or (lambda *a:asyncio.sleep(0))
                            guests.WAIT_S=4.0
                            t=asyncio.create_task(person(kind))
                            moves=[hit.id]+(evil if found<=4 else [evil[1]+"Z"*40000,"end"])
                            raw=json.dumps({"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"play","arguments":{"code":code,"moves":moves}}})
                            print("case",found,kind,len(raw))
                            d,x=await call(c,"play",raw=raw); print(d,len(x),ascii(x[:330])); await t
                            print("rest left",seated.guest.rest)
                            d,x=await call(c,"wait",code=code); print("wait",d,ascii(x[:100]))
                            break
                    quick(m,r,.4)
                else: pass
asyncio.run(asyncio.wait_for(main(),55))
