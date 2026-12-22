"""the same matches one after another and then side by side in threads, no clock: must be the same moves"""
import os, sys, time, random, threading
os.environ["HYPERDRAFT_STRICT"]="0"; sys.path.insert(0, os.getcwd())
import logging; logging.disable(logging.CRITICAL)
from src.table.game import Setup, table_game
from src.table.match import Match
game, level, n, most = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
rules=table_game(game); decks=[d.id for d in rules.decks()]
def one(seed, out, look):
    rng=random.Random(seed)
    for _ in range(200):
        a,b=rng.choice(decks),rng.choice(decks); sa,sb=rules.seat_for(a),rules.seat_for(b)
        if sa in(None,0) and sb in(None,1): break
    m=Match("0"*16,Setup(game,(a,b),rng.randrange(2),level,seed))
    for bot in m.bots.values():
        for p in (bot,getattr(bot,"planner",None)):
            if p is not None and hasattr(p,"clock"):
                try: p.clock=None if game!="draft" else (lambda:0.0)
                except Exception: pass
    look_=random.Random(seed)
    try:
        while m.ended is None and len(m.moves)<most:
            if m.bot_to_move: m.foe_step()
            else:
                L=[x for x in m.legal() if not x.disabled_reason]; mv=rng.choice(L)
                if look: m.preview(look_.choice(L).id)
                m.act(mv.id)
    except Exception as e:
        import traceback; out[seed]=("CRASH",traceback.format_exc()[-800:]); return
    out[seed]=(m.moves, m.ended and m.ended.cause, len(m.faults))
A,B={},{}
t=time.time()
for s in range(n): one(s,A,False)
t1=time.time()
th=[threading.Thread(target=one,args=(s,B,s%2==0)) for s in range(n)]
[x.start() for x in th]; [x.join() for x in th]
diff=[s for s in range(n) if A[s]!=B[s]]
print(game,level,"matches",n,"one by one %.0fs, side by side %.0fs"%(t1-t,time.time()-t1),"different:",diff,flush=True)
for s in diff[:2]:
    a,b=A[s],B[s]; i=next((i for i,(x,y) in enumerate(zip(a[0],b[0])) if x!=y),-1)
    print("   seed",s,"first at move",i,a[0][i:i+2] if a[0]!="CRASH" else a,b[0][i:i+2] if b[0]!="CRASH" else b,a[1:] ,b[1:])
import gc; print("   gc on:",gc.isenabled())
