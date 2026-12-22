"""natural race, nothing patched: a person's page waits (long poll) while a second request (concede/undo) comes at the end of the bot's turn"""
import asyncio, sys, os, time, random, pathlib, tempfile
os.environ["HYPERDRAFT_TABLE_DIR"]=tempfile.mkdtemp()
sys.path.insert(0, os.getcwd())
import logging; logging.disable(logging.CRITICAL)
from src.server.routes import table
what, game, secs = sys.argv[1], sys.argv[2], float(sys.argv[3])
async def main():
    t0=time.time(); tries=boom=hang=0; rng=random.Random(1); errs={}; longest=0
    loop=asyncio.get_running_loop(); lost=[]
    loop.set_exception_handler(lambda l,c: lost.append(repr(c.get("exception"))[:80]))
    while time.time()-t0<secs:
        p=await table.open_match(table.Open(game=game,level="regular",seed=rng.getrandbits(30))); mid=p["id"]
        for _ in range(60):
            s=table._seated[mid]
            if s.match.ended: break
            if p["turn"]=="you":
                mv=[m for m in p["moves"] if not m["why_not"]]; p=await table.move(mid,table.Move(move=rng.choice(mv)["id"],at=p["last"])); continue
            # opponent's turn: the page waits; Undo pressed / concede at some moment of it
            tries+=1; since=p["last"]; t=time.time()
            wait=asyncio.create_task(table.look(mid,since=since,wait=25))
            while s.match.turn_of=="foe" and not s.match.ended: await asyncio.sleep(0)
            try:
                if what=="undo": await table.undo(mid,table.At(at=since))
                else: await table.concede(mid,table.At(at=since))
            except Exception as e: boom+=1; errs[repr(e)[:60]]=errs.get(repr(e)[:60],0)+1
            p=await wait; d=time.time()-t; longest=max(longest,d)
            if d>5: hang+=1; print('first wait %.1f s; turn=%s now=%s driver=%r'%(d,p['turn'],s.match.turn_of,s.driver.done() and s.driver.exception()),flush=True)
            n=p["last"]
            if p["turn"]!="you" and not p["over"]:
                t=time.time(); p=await table.look(mid,since=n,wait=25)
                d=time.time()-t; longest=max(longest,d)
                if d>5: hang+=1; print("page waited %.1f s; match turn_of=%s thinking=%s answered turn=%s driver=%r"%(d,s.match.turn_of,s.thinking,p["turn"],s.driver.exception() if s.driver.done() else None),flush=True)
    print(what,game,"opponent turns",tries,"request failed",boom,errs,"page hung",hang,"longest %.1f"%longest,"drivers dead",len(lost),lost[:2])
asyncio.run(main())
