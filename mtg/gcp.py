import sys,io,contextlib,random,time,gc; sys.path.insert(0,'~/wt/mtg')
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.mtg import registry as R
    from src.ai.mtg.port import PORT
ids=list(R._decks())
def play(freeze):
    a,b=ids[1],ids[7]
    m=R.build_match(3,a,b,R.BOTS["hard"](3,a),R.BOTS["hard"](4,b)); g=m.game; g.state.options.auto_resolve_triggers=False; PORT.start(g)
    if freeze=="freeze": gc.collect(); gc.freeze()
    if freeze=="off": gc.collect(); gc.freeze(); gc.disable()
    tot=[0,0,[0,0,0]]
    def cb(ph,info):
        if ph=="start": tot[1]=time.process_time()
        else: tot[0]+=time.process_time()-tot[1]; tot[2][info["generation"]]+=1
    gc.callbacks.append(cb); t=time.process_time()
    while g.state.turn_number<7:
        d=PORT.decision(g); PORT.apply(g,m.bots[d.seat].decide(g,d,PORT))
    print(freeze,round(time.process_time()-t,2),"in gc",round(tot[0],2),tot[2]); gc.callbacks.clear(); gc.unfreeze(); gc.enable()
for f in ("plain","freeze","off","plain","freeze","off"): play(f)
