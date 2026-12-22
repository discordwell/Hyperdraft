"""why a move: seedwhy.py SEED WORDS -> the options as weighed at the moment the move's words hold WORDS"""
import sys,random,time; sys.path.insert(0,'.'); sys.path.insert(0,'scripts/cube')
import play as P
from src.ai.draft.player import Player
from src.ai.draft.bot import Mind
from src.ai.draft.drafter import whole
from src.ai.draft.words import Words
from src.engine import draft_core as D
seed=int(sys.argv[1]); d=P.drafted(seed,14,2); g=D.new_game((whole(*d[seed%4][:2]),whole(*d[(seed+1)%4][:2])),seed)
ps=[Player(s,P.level_of('hard'),random.Random(seed*2+s),time.process_time) for s in (0,1)]
while g.over is None:
    s=g.ask.seat; m=ps[s].move(g)
    if sys.argv[2] in Words(g,s).move(m):
        print('turn',g.turn,g.step,g.ask.kind,'chose',Words(g,s).move(m))
        mind=Mind(g,s,P.level_of('hard'),random.Random(1))
        for v,x in mind.ranked(D.moves(g))[:14]: print(v if not isinstance(v,float) else round(v,2),Words(g,s).move(x))
        break
    g.log=[]; D.apply(g,m)
