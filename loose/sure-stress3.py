import sys,random,time; sys.path[:0]=["~/lab/sure-mtg"]
from lab import *
import importlib.util
sp=importlib.util.spec_from_file_location("src.ai.mtg.combat_before","/tmp/sure-keep/combat_before.py"); old=importlib.util.module_from_spec(sp); sys.modules["src.ai.mtg.combat_before"]=old; sp.loader.exec_module(old)
from dataclasses import replace
rows=[]; bad=0; end=time.time()+200
for seed in range(400):
    rng=random.Random(seed); big=rng.choice((4,9,20)); pt=rng.choice((0,.2,.5)); fl=rng.choice((0,.2,.5)); na,nb=rng.randint(5,11),rng.randint(5,11)
    def u(i,seat): return dict(id=f"{seat}{i}",seat=seat,power=rng.randint(1,big),toughness=rng.randint(1,big),damage=0,keywords=frozenset(k for k,p in (("trample",pt),("reach",.2),("flying",fl*.5),("menace",.1),("first_strike",.05),("lifelink",.1),("deathtouch",.05)) if rng.random()<p),can_attack=seat=="A",can_block=True,value=float(rng.randint(1,9)))
    us=[u(i,"A") for i in range(na)]+[u(i,"B") for i in range(nb)]; life=(("A",rng.choice((5,12,25))),("B",rng.choice((5,12,25))))
    t=time.perf_counter(); p=old.plan_attack(old.Snapshot(attacker="A",defender="B",units=tuple(old.Unit(**x) for x in us),life=life,planeswalkers=()),W.SCORE,400); t1=time.perf_counter(); q=C.plan_attack(C.Snapshot(attacker="A",defender="B",units=tuple(C.Unit(**x) for x in us),life=life,planeswalkers=()),W.SCORE,400); t2=time.perf_counter()
    bad+=p.attacks!=q.attacks or abs(p.value-q.value)>1e-6; rows.append((round(t1-t,2),round(t2-t1,2),seed,na,nb,big,pt,fl,life[0][1]))
    if time.time()>end: break
print(len(rows),"different",bad,"sum",round(sum(r[0] for r in rows),1),round(sum(r[1] for r in rows),1)); print(*sorted(rows)[-6:],sep="\n"); print("new worst",sorted(r[1] for r in rows)[-6:])
