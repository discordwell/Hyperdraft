"""honest2.py lane lanes seconds FILE deals: as honest.py, with the facts where each play-out stops (t0, t2, t4)."""
from lab import *
from facts import facts
from src.table.ids import Counter, counted
lane,lanes,secs=map(int,sys.argv[1:4]); F=sys.argv[4]; D=int(sys.argv[5]); end=time.time()+secs
def raw(w,seat): 
    if w.is_game_over(): x=w.get_winner(); return "d" if x is None else "w" if x==seat else "l"
    return facts(w,seat)
ms=[json.loads(l) for l in open(F)]; order=list(range(len(ms))); random.Random(4).shuffle(order)
for i in order[lane::lanes]:
    m=ms[i]
    if m["win"] is None or m["bad"]: continue
    ids=Counter()
    with counted(ids), contextlib.redirect_stdout(io.StringIO()): g=R.deal(m["seed"],m["a"],m["b"]); PORT.start(g)
    seats=list(g.state.players); at={p:(T,s) for T,s,p in m["turns"]}; rng=random.Random(i)
    try:
        for n,aid in enumerate(m["log"]):
            if n in at and at[n][0]>1 and rng.random()<.6:
                T,s=at[n]; seat=seats[rng.randrange(2)]; row=dict(i=i,T=T,mover=seats[s]==seat,won=int(m["win"]==seats.index(seat)),same=m["a"]==m["b"])
                for t in (0,2,4):
                    got=[]
                    for k in range(1 if t==0 else D):
                        w=fork_for_seat(g,seat,PORT,random.Random(k))
                        with uncollected():
                            if t: Q.play_out(w,seat,k,t)
                            got.append(raw(w,seat))
                    row[f"t{t}"]=got
                print(json.dumps(row),flush=True); gc.collect()
            with counted(ids): r=PORT.apply(g,Action(aid,"","x"))
            if not r.ok: raise RuntimeError(f"{aid}: {r.reason}")
            if n%12==0: gc.collect()
            if time.time()>end: break
    except Exception as e: print("ERR",i,repr(e)[:200],file=sys.stderr)
    if time.time()>end: break
