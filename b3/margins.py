import os,sys,random,time
sys.path.insert(0,os.getcwd()); sys.path.insert(0, os.path.expanduser('$LEAD/reports/bounds/3'))
from dataclasses import replace
from src.ai.mtg import combat as C
from src.ai.mtg.worth import SCORE as S
from combat_probe import snap
def old(snapshot, score):
    needed=0
    power=sum(u.power*(2 if "double_strike" in u.keywords else 1)+u.ping for u in snapshot.units if u.seat==snapshot.attacker and u.can_attack)
    if power<dict(snapshot.life)[snapshot.defender]: return 0.0
    for b in snapshot.units:
        if b.seat==snapshot.defender and b.can_block:
            f=C._crack_back(replace(snapshot,units=tuple(u for u in snapshot.units if u.id!=b.id)),score,None,score.lost,C._Work(None)); needed+= f is not None and snapshot.defender in f[-1].lost
    return score.thin*needed
bad=n=pos=0; a=b=0
for seed in range(400):
    s=snap(seed,2+seed%5,2+(seed//3)%5,1+seed%2,life=4+seed%20)
    w=C._Work(); t=time.process_time(); x=C._margin(s,S,w); a+=time.process_time()-t; t=time.process_time(); y=old(s,S); b+=time.process_time()-t
    n+=1; bad+= x!=y; pos+= y>0
print(n,'boards',pos,'with a margin',bad,'differ',round(a,1),'s against',round(b,1))
