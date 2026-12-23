import os,sys,random,time
sys.path.insert(0,os.getcwd())
from src.ai.mtg import combat, worth
from tests.ai.mtg.test_combat_time import _unit
C=combat._compose; n=[0]
def c(*a,**k):
    n[0]+=1
    if n[0]>2_000_000: raise KeyboardInterrupt
    return C(*a,**k)
combat._compose=c
for seed in range(int(sys.argv[1])):
    rng=random.Random(seed); units=[_unit(rng,f"a{i}","A",True) for i in range(10)]+[_unit(rng,f"d{i}","D",False) for i in range(10)]
    s=combat.Snapshot("A","D",tuple(units),(("A",20),("D",20)),(("pwD","D",4),("pwA","A",4)))
    n[0]=0; t=time.process_time()
    try: p=combat.plan_attack(s,worth.SCORE); r=(len(p.attacks),round(p.value,2))
    except KeyboardInterrupt: r='over'
    print(seed,n[0],round(time.process_time()-t,1),r,flush=True)
