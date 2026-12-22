import cProfile,pstats,sys,io,contextlib,random; sys.path.insert(0,'~/wt/mtg')
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.mtg import registry as R, quick
    from src.ai.mtg.port import PORT
    from src.ai.core.fork import fork_for_seat, Mold
ids=list(R._decks()); a,b=ids[1],ids[7]
m=R.build_match(3,a,b,R.BOTS["hard"](3,a),R.BOTS["hard"](4,b)); g=m.game; g.state.options.auto_resolve_triggers=False; PORT.start(g)
seats=list(m.bots)
while g.state.turn_number<6:
    d=PORT.decision(g); PORT.apply(g,m.bots[d.seat].decide(g,d,PORT))
w=fork_for_seat(g,seats[0],PORT,random.Random(1)); mo=Mold(w); ws=[mo.cast() for _ in range(10)]
pr=cProfile.Profile(); pr.enable()
for k,x in enumerate(ws): quick.play_out(x,seats[0],k)
pr.disable(); pstats.Stats(pr).sort_stats("cumulative").print_stats(45)
