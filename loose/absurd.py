import sys,os,asyncio,time,resource; sys.path.insert(0,os.getcwd())
os.environ["HYPERDRAFT_TABLE_DIR"]="/tmp/absurd-table"
from src.server import guests; from src.server.routes import table
async def main():
    gaps=[]; 
    async def tick():
        last=time.monotonic()
        while True:
            await asyncio.sleep(.01); n=time.monotonic(); gaps.append(n-last); last=n
    seats=[]
    for g in ["hearthstone"]*20+["mtg"]*10:
        s=await table.seat(table.Open(game=g,level="regular",guest="you",seed=len(seats))); await s.until(lambda:s.guest.mine,20); seats.append(s)
    T=asyncio.create_task(tick()); m0=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss
    took=[]; words=set()
    async def call(s,lines):
        t=time.monotonic(); w=await guests.think(s.guest.guest.code,lines); took.append(time.monotonic()-t); words.add(w.split("\n")[0][:110])
    def bad(s):
        ok=[m.id for m in s.match.legal(s.guest.seat) if not m.disabled_reason and m.kind not in("end","done","end_turn")] or ["x"]
        return [[ok[0]]*5000,["x:"*200]*5000,(ok*40)[:3000],["\x00","play:-1:999999999999999999999:o99","back+play:1","end"]*500]
    before=[str(s.match.board(seat=s.guest.seat))+str(s.match.moves) for s in seats]
    async def probe():
        await asyncio.sleep(3); t=time.monotonic(); s=await table.seat(table.Open(game="kindling",level="regular")); return time.monotonic()-t
    p=asyncio.create_task(probe())
    await asyncio.gather(*(call(s,bad(s)) for s in seats for _ in range(3)))
    print("calls",len(took),"longest %.1f"%max(took),"loop stood still at most %.2f"%max(gaps),"new match during %.2f s"%await p,"memory +%d MB"%((resource.getrusage(resource.RUSAGE_SELF).ru_maxrss-m0)//1024))
    print("matches changed",sum(b!=str(s.match.board(seat=s.guest.seat))+str(s.match.moves) for b,s in zip(before,seats)))
    [print("  ",w) for w in sorted(words)[:8]]; os._exit(0)
asyncio.run(main())
