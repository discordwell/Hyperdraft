import sys,random,io,contextlib
sys.path.insert(0,'.')
with contextlib.redirect_stdout(io.StringIO()):
    from src.table.game import Setup, table_game
r=table_game("minecraft"); P=r.port
dealt=r.deal(Setup("minecraft",("miner","miner"),None,"hard",11)); G=dealt.game
s0,s1=dealt.seats; hard={s:r.bot(s,"miner","hard",i) for i,s in enumerate(dealt.seats)}
q=[]; n=0
while P.outcome(G) is None and n<140:
    d=P.decision(G); w=G.world
    able=[a for a in P.legal(G,d) if not a.disabled_reason]
    if d.seat==s0:
        if len(able)==1: a=able[0]
        else:
            if not q:
                L=r.lines(G,s0,"miner",.3,n); q=[m.id for m in L[0]]
                h=hard[s0]; h.queue=[]; hm=h.decide(G,d,P).id
                print(f"T{w.turn} hp {w.seats[0].hp}/{w.seats[1].hp}  lines0={q}  | hard first={hm}")
            x=q.pop(0); a=next((m for m in able if m.id==x),None)
            if a is None: print("  LOST",x); q=[]; continue
    else: a=hard[d.seat].decide(G,d,P); 
    P.apply(G,a); n+=1
print(P.outcome(G))
