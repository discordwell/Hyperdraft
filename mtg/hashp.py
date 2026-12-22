import sys,io,contextlib,random,time,enum; sys.path.insert(0,'~/wt/mtg')
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.mtg import registry as R
    from src.ai.mtg.port import PORT
    from src.ai.core.fork import fork_for_seat, Mold
    import src.engine.types as T
ids=list(R._decks()); a,b=ids[1],ids[7]
m=R.build_match(3,a,b,R.BOTS["regular"](3,a),R.BOTS["regular"](4,b)); g=m.game; g.state.options.auto_resolve_triggers=False; PORT.start(g)
while g.state.turn_number<8:
    d=PORT.decision(g); PORT.apply(g,m.bots[d.seat].decide(g,d,PORT))
w=fork_for_seat(g,list(m.bots)[0],PORT,random.Random(1)); mo=Mold(w)
def t(f,n):
    best=9
    for _ in range(n):
        s=time.process_time(); f(); best=min(best,time.process_time()-s)
    return round(best*1000,2)
print("cast",t(mo.cast,30),"mold",t(lambda:Mold(w),15))
import gc
gc.disable(); print("no gc: cast",t(mo.cast,30),"mold",t(lambda:Mold(w),15)); gc.enable(); print(gc.get_threshold(), gc.get_count())
n=0
for c in list(vars(T).values()):
    if isinstance(c,type) and issubclass(c,enum.Enum) and c.__module__==T.__name__: c.__hash__=object.__hash__; n+=1
w=fork_for_seat(g,list(m.bots)[0],PORT,random.Random(1)); mo=Mold(w)
print(n,"cast",t(mo.cast,30),"mold",t(lambda:Mold(w),15))
import cProfile,pstats
pr=cProfile.Profile(); pr.enable(); mo.cast(); pr.disable(); pstats.Stats(pr).sort_stats("tottime").print_stats(14)
