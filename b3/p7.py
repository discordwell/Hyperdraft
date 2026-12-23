import os,sys,random,cProfile,pstats
sys.path.insert(0,os.getcwd())
from src.ai.mtg import combat, worth
from tests.ai.mtg.test_combat_time import _unit
rng=random.Random(7); units=[_unit(rng,f"a{i}","A",True) for i in range(10)]+[_unit(rng,f"d{i}","D",False) for i in range(10)]
s=combat.Snapshot("A","D",tuple(units),(("A",20),("D",20)),(("pwD","D",4),("pwA","A",4)))
p=cProfile.Profile(); p.enable(); combat.plan_attack(s,worth.SCORE); p.disable()
pstats.Stats(p).sort_stats('tottime').print_stats(16)
pstats.Stats(p).print_callers('plan')
