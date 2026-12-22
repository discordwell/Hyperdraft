import sys,random,time; sys.path.insert(0,"~/wt/mtg")
from src.ai.mtg import combat as C, win
worst=[]
for seed in range(200):
    rng=random.Random(seed); big=rng.choice((3,9,40)); pt=rng.choice((0,.3,1)); fl=rng.choice((0,.3,1)); na,nb=rng.randint(4,9),rng.randint(4,12)
    def u(i,seat,att): return C.Unit(f"{seat}{i}",seat,rng.randint(1,big),rng.randint(1,big),0,frozenset(k for k,p in (("trample",pt),("reach",.2),("flying",fl*.5),("menace",.15),("first_strike",.1),("lifelink",.15),("deathtouch",.1)) if rng.random()<p),att,not att,1.0)
    a=[u(i,"A",True) for i in range(na)]; b=[u(i,"B",False) for i in range(nb)]
    s=C.Snapshot(attacker="A",defender="B",units=tuple(a+b),life=(("A",20),("B",rng.choice((3,10,20,60)))),planeswalkers=())
    w=C._Work(None); t=time.perf_counter(); p=C._BlockSolver(s,win.LIFE,w).plan(tuple((x.id,"B") for x in a),value_only=True); worst.append((round(time.perf_counter()-t,2),w.spent,seed,big,pt,fl,na,nb,dict(p.outcome.life)["B"]))
    if sum(x[0] for x in worst)>100: break
print(*sorted(worst,key=lambda x:-x[0])[:8],len(worst),sep="\n")
