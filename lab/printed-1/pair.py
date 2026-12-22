"""pair.py TREE lane lanes seconds level deck[,deck] : the decks named against each of the eight, same deals whatever the tree; a line a match."""
import sys, time, json, io, contextlib, gc, random
sys.path.insert(0, sys.argv[1])
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.mtg import registry as R
    from src.ai.mtg.bot import Bot
    from src.ai.mtg.port import PORT
    from src.ai.core.uncollected import uncollected
off=uncollected(); off.__enter__()
lane,lanes,secs=map(int,sys.argv[2:5]); level=sys.argv[5]
ids=sorted(R._decks()); mine=[d for d in ids if any(d.startswith(x) for x in sys.argv[6].split(","))]
pairs=[(a,b) for a in mine for b in ids if a!=b]; random.Random(3).shuffle(pairs)
t_end=time.time()+secs; k=lane-lanes
while time.time()<t_end:
    k+=lanes; a,b=pairs[k%len(pairs)]; seed=90000+k
    if (k//len(pairs))%2: a,b=b,a
    m=R.build_match(seed,a,b,lambda s:Bot(s,level,random.Random(seed),deck=a),lambda s:Bot(s,level,random.Random(seed+7),deck=b)); g=m.game
    gc.collect(); PORT.start(g); n=0; t=time.process_time(); worst=0
    while (d:=PORT.decision(g)) is not None and n<3000 and g.state.turn_number<80:
        n+=1
        if n%12==0: gc.collect()
        t1=time.process_time(); act=m.bots[d.seat].decide(g,d,PORT); worst=max(worst,time.process_time()-t1)
        if not PORT.apply(g,act).ok: print(json.dumps(dict(k=k,bad=act.id)),flush=True); break
    o=PORT.outcome(g); seats=list(m.bots)
    print(json.dumps(dict(k=k,a=a,b=b,win=None if o is None or o.winner is None else [a,b][seats.index(o.winner)],turns=g.state.turn_number,cpu=round(time.process_time()-t,1),worst=round(worst,2))),flush=True)
