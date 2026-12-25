import sys; sys.path.insert(0,'~/wt/clean-old'); sys.path.insert(0,'~/wt/clean-old/tests')
import os; os.environ['HYPERDRAFT_STRICT']='1'
from src.engine import make_creature
from tests.mtg_small_cards import CARDS
from tests.table.mtg_table import *
def made(size,text=""):
    n=f"{text or 'Plain'} {size}"; p,t=map(int,size.split('/'))
    CARDS[n]=make_creature(name=n,power=p,toughness=t,mana_cost="{1}",colors=set(),text=text); return n
def fight(att, blockers):
    a=made(*att); bs=[made(*b) for b in blockers]
    m=table({"board":[a]},{"board":bs},bot=lambda: Blocker())
    do(m,f"Attack them with {a}"); do(m,"Declare the attack")
    print([s.kind for s in m.steps][-6:], labels(m)[:6], m.board()["step"], m.board()["ask"])
    return m
class Blocker:
    def decide(self,game,d,port):
        acts=port.legal(game,d)
        if d.kind=="block": return max(acts,key=lambda a:a.id.count(">"))
        return next((a for a in acts if a.id in("pass","attack:")),acts[0])
for att,bl in [(("5/5","Trample"),[("1/1",)]),(("6/6","Trample"),[("2/2",),("1/1",)]),(("2/2","Trample\nDouble strike"),[("3/3",)]),(("4/4","Trample, double strike"),[("3/3",)])]:
    m=fight(att,bl); b=m.board(); print(b["you"]["life"],b["foe"]["life"],names(m,"you","graveyard"),names(m,"foe","graveyard"))
