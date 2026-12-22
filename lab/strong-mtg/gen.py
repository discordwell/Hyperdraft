"""gen.py lane lanes seconds seed: the quick player with itself; at the start of each turn what stands there (facts), one line a match."""
from lab import *
from facts import facts
lane,lanes,secs,seed=map(int,sys.argv[1:5]); end=time.time()+secs; n=seed*100000+lane
from src.table.ids import Counter, counted
while time.time()<end:
    n+=lanes; rng=random.Random(n); a,b=rng.choice(IDS),rng.choice(IDS); t0=time.process_time()
    try:
        with counted(Counter()), contextlib.redirect_stdout(io.StringIO()):
            g=R.deal(n,a,b); PORT.start(g); seats=list(g.state.players)
            for p in seats:                                     # keeps by Hard's rule, then all quick
                pass
            P.rush(g,""); players={p:Q.Bot(p,"regular",random.Random(n)) for p in seats}; rows=[]; turn=g.state.turn_number; idle=None
            for _ in range(12000):
                d=PORT.decision(g)
                if d is None or g.state.turn_number>70: break
                if g.state.turn_number!=turn:
                    turn=g.state.turn_number; idle=None
                    if turn>1:
                        for p in seats:
                            if rng.random()<.5: rows.append([turn,seats.index(p),facts(g,p)])
                listed=None
                if d.kind=="main" and g.stack.is_empty():
                    if (now:=Q._means(g,d.seat))==idle: move=Q._PASS
                    else:
                        listed,move=Q._cast(g,d.seat,players[d.seat]); idle=now if move is Q._PASS else None
                else: move=Q._move(g,d)
                if not PORT.apply(g,move,listed).ok: PORT.apply(g,Q._PASS)
            if not g.is_game_over(): continue
            x=g.get_winner()
            if x is None: continue
        print(json.dumps(dict(n=n,a=SHORT[a],b=SHORT[b],won=seats.index(x),T=g.state.turn_number,s=round(time.process_time()-t0,2),rows=rows)),flush=True)
    except Exception as e: print("ERR",n,repr(e)[:200],file=sys.stderr)
    gc.collect()
