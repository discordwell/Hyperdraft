import random,sys,itertools
sys.path.insert(0,"~/wt/clean-house-read")
from dataclasses import replace
from src.ai.finance.mind import LEVELS, Mind
from src.ai.finance.search import answer_block
from src.engine import finance_core as C
from tests.table.finance_floor import at, table
import time
def first(m,f):
    g=f.copy()
    ms=[]
    for _ in range(6):
        mv=m.move(g); ms.append(mv[0]); 
        if mv[0] in("fight","end"): return mv[0]
        C.apply(g,mv)
    return ms
for tries in (16,):
  for debt,cap in itertools.product((3,4,5,6),((5,12),(5,20),(8,12),(8,20))):
    f=table([("Stag",debt)],["Dove"],cash=0,capital=cap,tape=[0,0,0,1],hidden=["Tripwire"],their_library=["Riptide"]*9)
    lv=replace(LEVELS["hard"],tries=tries)
    a=[];b=[]
    t=time.time()
    for s in range(3):
        a.append(first(Mind(0,lv,random.Random(s)),f))
        m=Mind(0,lv,random.Random(s)); m.slept={f.seats[1].hidden[0].id:{"attack"}}
        b.append(first(m,f))
    print(debt,cap,a,b,round(time.time()-t,1))
