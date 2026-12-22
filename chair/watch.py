"""watch.py <game> <deckA> <deckB> <levelA> <levelB> <seed> [--brief] [--clock]: a match move by move, told from the mover's side."""
import contextlib, io, random, statistics, sys, time
sys.path.insert(0, ".")
import importlib
args=[a for a in sys.argv[1:] if not a.startswith("--")]; brief="--brief" in sys.argv; clocked="--clock" in sys.argv
with contextlib.redirect_stdout(io.StringIO()):
    from src.table.game import Setup, table_game
    from src.table import telling
    from src.ai.core.seeds import seed_for
    game=args[0]; rules=table_game(game); reg=importlib.import_module(f"src.ai.{game}.registry")
    decks=[d.id for d in rules.decks()]
def run(a,b,la,lb,seed,show=True):
    makers=[reg.BOTS[l](seed_for(seed,"table bot",i),d) for i,(l,d) in enumerate(((la,a),(lb,b)))]
    m=reg.build_match(seed,a,b,*makers)
    if game in ("scp","hearthstone","pokemon","mtg","cats") and hasattr(rules,"start"): rules.start(m.game)
    bots=m.bots; seats=list(bots); g=m.game
    if clocked:
        for x in bots.values():
            for t in (x,getattr(x,"planner",None)):
                if hasattr(t,"clock"): t.clock=time.monotonic
    port=rules.port; times={s:[] for s in seats}; last=None; n=0; moves=[]
    while (d:=port.decision(g)) is not None and n<1500:
        s=d.seat
        if show and s!=last:
            board=rules.board(g,s); 
            print(f"\n=== {s} ({(la,lb)[seats.index(s)]} {(a,b)[seats.index(s)]}) to move, decision {n}")
            if not brief: print(rules.tell(board))
        last=s
        t=time.monotonic(); act=bots[s].decide(g,d,port); dt=time.monotonic()-t; times[s].append(dt)
        if show: print(f"  -> {act.label}   ({dt*1000:.0f} ms, of {len(port.legal(g,d))})", flush=True)
        port.apply(g,act); n+=1
    o=port.outcome(g)
    return o,times,n
if __name__=="__main__":
    a,b,la,lb,seed=args[1:6]
    o,times,n=run(a,b,la,lb,int(seed))
    print("\nEND",o,n)
    for s,ts in times.items():
        ts=sorted(x for x in ts if x>0.005)
        if ts: print(s,len(ts),"plans, median %.2f p95 %.2f max %.2f s"%(statistics.median(ts),ts[int(.95*(len(ts)-1))],ts[-1]))
