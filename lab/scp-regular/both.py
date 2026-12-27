import sys; sys.path.insert(0,"~/wt/scp-balance"); sys.path.insert(0,"~/wt/scp-balance/tests/ai/scp")
import test_rules as T
from src.ai.scp import bot as B
f=T.test_thieves_on_regular_come_for_a_warm_curtain_and_do_not_throw_a_full_hand_away
real=T.regular_turn
for name,lv in (('new',B.LEVELS['regular']),('old',(B.LEVELS['regular'][0],B.Budget(120,(0,-1),1.0)))):
    B.LEVELS['regular']=lv
    for pair in (("nightshift","graves"),("blackfiles","redrite")):
        seen=[]
        T.regular_turn=lambda s,seed: (seen.append(real(s,seed)),seen[-1])[1]
        try: f(*pair); r='passes'
        except AssertionError: r='FAILS'
        print(name,pair,r,'in',sum(a for a,_ in seen),'of',len(seen),'thrown',sum(b for _,b in seen))
