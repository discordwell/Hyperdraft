import sys; sys.path[:0]=["~/lab/sure-mtg"]
from lab import *
import importlib.util
sp=importlib.util.spec_from_file_location("src.ai.mtg.combat_before","/tmp/sure-keep/combat_before.py"); old=importlib.util.module_from_spec(sp); sys.modules["src.ai.mtg.combat_before"]=old; sp.loader.exec_module(old)
def board(M,n):
    # different creatures on both sides, no keywords
    a=[M.Unit(f"a{i}","A",1+i%9,1+(i*5)%9,0,frozenset(),True,True,1.0+i) for i in range(n)]
    b=[M.Unit(f"b{i}","B",1+(i*2)%9,1+(i*7)%9,0,frozenset(),False,True,1.0+(i*3)%7) for i in range(n)]
    return M.Snapshot(attacker="A",defender="B",units=tuple(a+b),life=(("A",25),("B",25)),planeswalkers=())
for n in (8,9,10):
    for M in (old,C):
        c=[0]; real=M._compose
        def f(*a,**k): c[0]+=1; return real(*a,**k)
        M._compose=f; t=time.perf_counter(); p=M.plan_attack(board(M,n),W.SCORE,400); print(n,M.__name__,round(time.perf_counter()-t,2),c[0],round(p.value,2),p.attacks); M._compose=real
