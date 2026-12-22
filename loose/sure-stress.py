import sys,random,time; sys.path.insert(0,"~/wt/mtg")
from src.ai.mtg import combat as C, win
from dataclasses import replace
rng=random.Random(int(sys.argv[1]) if len(sys.argv)>1 else 1); worst=[]
for n in range(int(sys.argv[2]) if len(sys.argv)>2 else 40):
    def u(i,seat,att): return C.Unit(f"{seat}{i}",seat,rng.randint(1,9),rng.randint(1,9),0,frozenset(k for k in ("trample","reach","flying","menace","first_strike","lifelink") if rng.random()<.15),att,not att,1.0)
    a=[u(i,"A",True) for i in range(8)]; b=[u(i,"B",False) for i in range(8)]
    s=C.Snapshot(attacker="A",defender="B",units=tuple(a+b),life=(("A",20),("B",rng.randint(5,30))),planeswalkers=())
    w=C._Work(int(sys.argv[3])) if len(sys.argv)>3 else C._Work(None)
    if w.limit: w.arm()
    t=time.perf_counter(); p=C._BlockSolver(s,win.LIFE,w).plan(tuple((x.id,"B") for x in a),value_only=True); worst.append((round(time.perf_counter()-t,2),w.spent,None if p.outcome is None else dict(p.outcome.life)["B"]))
    if sum(x[0] for x in worst)>60: break
print(sorted(worst,key=lambda x:-x[0])[:6],len(worst))
