import sys,os,random,contextlib,io,time; sys.path.insert(0,os.getcwd())
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.scp import registry as reg
    from src.ai.scp.bot import think, Budget, choices
    from src.ai.scp.port import SEATS, PORT
    from src.ai.core.seeds import seed_for
a,b,seed,stop=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
ms=[reg.BOTS["hard"](seed_for(seed,"table bot",i),d) for i,d in enumerate((a,b))]
m=reg.build_match(seed,a,b,*ms); g=m.game; n=0
while (d:=PORT.decision(g)) is not None and n<stop:
    act=m.bots[d.seat].decide(g,d,PORT); PORT.apply(g,act); n+=1
d=PORT.decision(g); s=g.site; seat=SEATS.index(d.seat)
print(d, len(choices(s)))
name=lambda mv: PORT.action(s,mv).label
for tries,k in ((700,3),(6000,2)):
    for r in range(k):
        t=time.time(); mv,worth=think(s,seat,random.Random(r),Budget(tries,2)); 
        print(tries, "%.1fs"%(time.time()-t), "|", "; ".join(f"{name(x)} {v:.2f}" for v,x in worth[:5]))
