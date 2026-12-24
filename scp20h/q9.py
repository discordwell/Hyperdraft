import sys; sys.path.insert(0,'~/wt/strong-scp')
import random
from src.ai.scp import bot as B
from src.ai.scp.port import SEATS
import tests.ai.scp.test_shown as T
n=int(sys.argv[1]); cnt=[0]; seeds=int(sys.argv[2])
def turn(s,seed,answer=("leave",),clock=None):
    t,me,bot=s.turn,s.seat,B.Bot(SEATS[s.seat],"hard",random.Random(seed),tries=n)
    while s.over is None and s.turn==t: s.do(bot.move(s) if s.to_move()[0]==me else answer if answer in s.moves() else s.moves()[-1])
    return s
T.turn_of_hard=turn
src=T.test_the_thieves_break_in_while_they_can_pay_for_it
class R:  # range(6) -> all seeds, and count
    pass
T.range=lambda k: __import__('builtins').range(seeds)
T.sum=lambda x: cnt.__setitem__(0,__import__('builtins').sum(x)) or 99
src(); print("9fde break-in",n,"tries:",cnt[0],"of",seeds)
