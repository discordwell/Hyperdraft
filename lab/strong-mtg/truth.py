"""truth.py lane lanes seconds seed: decisions of matches of Hard with itself. For each line a guest is offered: what the play-outs say (raw end values after 2,
4 and 8 turns, K deals) and how the match really ends when two Regulars play it to the end from there (M other deals). One json line a decision."""
from lab import *
from src.ai.mtg.hand import sit
lane,lanes,secs,s0=map(int,sys.argv[1:5]); K=int(os.environ.get("K","16")); M=int(os.environ.get("M","8")); H=(2,4,8); rules=table_game("mtg"); end=time.time()+secs; k=lane-lanes; rng=random.Random(s0*100+lane)
def raw(w,seat):
    if w.is_game_over(): x=w.get_winner(); return .5 if x is None else 1e3 if x==seat else -1e3
    return round(W.value(w,W.Eye.of(w,seat),Q.WORK),1)
def finish(w,seat,seed):
    P.rush(w,""); P._cursor(w)["rush"]=None
    bots={s:bot(s,"regular",seed+i,False) for i,s in enumerate(w.state.players)}; n=0
    while (d:=PORT.decision(w)) is not None and n<2500 and w.state.turn_number<90:
        n+=1; 
        if not PORT.apply(w,bots[d.seat].decide(w,d,PORT)).ok: break
    x=w.get_winner() if w.is_game_over() else None
    return .5 if x is None else float(x==seat)
while time.time()<end:
    k+=lanes; a=IDS[rng.randrange(8)]; b=IDS[rng.randrange(8)]
    with contextlib.redirect_stdout(io.StringIO()): g=rules.deal(Setup("mtg",(a,b),None,"hard",s0*1000+k)).game
    seats=list(g.state.players); bots={s:bot(s,"hard",s0+k+i,deck=(a,b)[i]) for i,s in enumerate(seats)}; n=0; took=0
    while (d:=PORT.decision(g)) and time.time()<end and took<4 and n<3000:
        n+=1
        if d.kind in("main","attack","block","mulligan") and rng.random()<{"main":.08,"attack":.04,"block":.15,"mulligan":.3}[d.kind]:
            gg=fork(g); sit(gg,d.seat); deck=(a,b)[seats.index(d.seat)]
            with contextlib.redirect_stdout(io.StringIO()): L=rules.lines(gg,d.seat,deck,2.4,n)
            if len(L)>1:
                took+=1; row=dict(T=g.state.turn_number,kind=d.kind,deck=SHORT[deck],foe=SHORT[(b,a)[seats.index(d.seat)]],n=len(L),lines=[[m.id for m in l] for l in L]); t0=time.time()
                for h in H:
                    t=time.time(); row[f"h{h}"]=[]
                    for l in L:
                        got=[]
                        for q in range(K):
                            w=fork_for_seat(gg,d.seat,PORT,random.Random(q))
                            with uncollected(): rules.play_line(w,d.seat,l); Q.play_out(w,d.seat,q,h); got.append(raw(w,d.seat))
                        row[f"h{h}"].append(got); gc.collect()
                    row[f"s{h}"]=round((time.time()-t)/K/len(L),3)
                t=time.time(); row["end"]=[]
                for l in L:
                    got=[]
                    for q in range(M):
                        w=fork_for_seat(gg,d.seat,PORT,random.Random(900+q))
                        with uncollected(): rules.play_line(w,d.seat,l); got.append(finish(w,d.seat,q))
                        gc.collect()
                    row["end"].append(got)
                row["send"]=round((time.time()-t)/M/len(L),2); print(json.dumps(row),flush=True)
        with uncollected(): x=bots[d.seat].decide(g,d,PORT)
        if n%12==0: gc.collect()
        PORT.apply(g,x)
    del g,bots; gc.collect()
