import sys, random, dataclasses; sys.path.insert(0,'~/wt/yugioh')
import tests.test_yugioh_core_rules as T
from src.ai.yugioh import bot
old = dataclasses.replace(bot.HARD, sees=0)
made=[]
S=T.Scene
class Rec(S):
    def __init__(self,*a,**k): super().__init__(*a,**k); made.append(self)
T.Scene=Rec
for f in (T.test_hard_takes_a_win_that_needs_a_small_monster_to_clear_the_way,T.test_hard_does_not_end_its_turn_dead_to_what_lies_open):
    try: f(); print('new ok')
    except AssertionError as e: print('new fails',str(e)[:300])
    s=made[-1]
    print('old:',[(d.over, 'their Wave-Motion Cannon' in d.grave[1]) for d in (T.turn_of_hard(s,n,old) for n in range(10))])
