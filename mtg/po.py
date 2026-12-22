import sys,io,contextlib,time,random; sys.path.insert(0,'~/wt/mtg')
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.mtg import registry as R, quick
    from src.ai.mtg.port import PORT
    from src.ai.core.fork import fork_for_seat, Mold
ids=list(R._decks()); 
a,b=ids[int(sys.argv[1])],ids[int(sys.argv[2])]
m=R.build_match(3,a,b,R.BOTS["hard"](3,a),R.BOTS["hard"](4,b)); g=m.game; g.state.options.auto_resolve_triggers=False; PORT.start(g)
seats=list(m.bots); done=set()
while (d:=PORT.decision(g)) is not None:
    if d.kind=="main" and d.seat==seats[0] and g.state.turn_number not in done and g.state.turn_number%4 in(1,2):
        done.add(g.state.turn_number)
        w=fork_for_seat(g,seats[0],PORT,random.Random(1)); mo=Mold(w); r=[];t=time.process_time()
        for k in range(12): r.append(quick.play_out(mo.cast(),seats[0],k))
        print("turn",g.state.turn_number,"chance %.2f"%(sum(r)/12),"ms each %.0f"%((time.process_time()-t)/12*1000),[round(x,2) for x in r[:6]],flush=True)
    r=PORT.apply(g,m.bots[d.seat].decide(g,d,PORT)); assert r.ok
print("winner",seats.index(PORT.outcome(g).winner))
