import sys,time,random,io,contextlib
sys.path.insert(0,'.')
with contextlib.redirect_stdout(io.StringIO()):
    from src.table.game import Setup, table_game
    from src.table.thinking import weigh
g=sys.argv[1]; r=table_game(g); D=r.first_match()
dealt=r.deal(Setup(g,D,None,"regular",5)); G=dealt.game; P=r.port; bots={s:r.bot(s,D[i],"regular",i) for i,s in enumerate(dealt.seats)}
t=time.time(); n=0
while n<(14 if g=="yugioh" else 60) and P.outcome(G) is None and time.time()-t<25:
    d=P.decision(G); P.apply(G,bots[d.seat].decide(G,d,P)); n+=1
print("60 regular moves",round(time.time()-t,2), P.outcome(G))
d=P.decision(G); seat=d.seat
for sec in (.3,1.5):
    t=time.time(); L=r.lines(G,seat,D[dealt.seats.index(seat)],sec,3); print("lines",len(L),round(time.time()-t,2))
for l in L: print("  ",[a.id for a in l])
t=time.time(); W=weigh(r,G,seat,L if len(L)>1 else L*2,1,tries=40); k=sum(len(w.won) for w in W); print("playout ms",1000*(time.time()-t)/k,k,[(round(w.mean,2),round(w.margin,2),len(w.won)) for w in W])
