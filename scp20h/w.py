import sys; sys.path.insert(0,'~/wt/strong-scp')
import random
from collections import Counter
from src.ai.scp import bot as B
from src.ai.scp.port import HAND, SEATS
import tests.ai.scp.test_win as W
said=Counter()
def turn(s,seed,answer=("leave",),clock=None):
    me,t,bot=s.seat,s.turn,B.Bot(SEATS[s.seat],"hard",random.Random(seed),tries=600); o=[]
    while s.over is None and s.turn==t:
        if s.to_move()[0]==me: m=bot.move(s); o.append(HAND.action(s,m).label); s.do(m)
        else: s.do(answer if answer in s.moves() else s.moves()[-1])
    said[" / ".join(o)]+=1; return s
import tests.ai.scp.test_shown as T
T.turn_of_hard=turn
name=sys.argv[1]; f=getattr(T,name); bad=0; n=int(sys.argv[2])
if len(sys.argv)>3:
    import dataclasses; h=dataclasses.replace(B.HARD,heeds=False); B.LEVELS["hard"]=(h,h)
for seed in range(n):
    try: f.__wrapped__(seed) if hasattr(f,"__wrapped__") else f(seed)
    except AssertionError: bad+=1; said["  ^ fails"]+=1
print(name,sys.argv[3:],"fails",bad,"of",n)
for k,v in said.most_common(9): print("  ",v,k)
