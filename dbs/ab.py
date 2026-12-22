"""play.py where a level may name its weights: hard:plays=0@/tmp/dbs/w1.json. Same arguments."""
import sys,json,math,random,time; sys.path.insert(0,'.'); sys.path.insert(0,'scripts/cube')
import play as P
from src.ai.draft import value as V, player
SETS={}
def load(path):
    if path in SETS: return SETS[path]
    W=json.loads(open(path or V.WEIGHTS).read()); L=[0.0]
    for n in range(1,21): L.append(L[-1]+W['land']*(1.0 if n<=3 else .8 if n<=5 else .4 if n<=7 else .1))
    SETS[path]=dict(W=W,TABLE=W['table'],HAND=dict(W['hand']),WORDS={k:tuple(v) for k,v in W['words'].items()},POWER=W['power'],TOUGH=W['tough'],LAND=W['land'],CARD=W['card'],HELD=W.get('held_lands',(.9,.3)),
        _LIFE=[-V.DEAD]+[W['life_scale']*(1-math.exp(-n/W['life_span'])) for n in range(1,121)],LANDS=L)
    return SETS[path]
def put(path):
    for k,v in load(path).items(): setattr(V,k,v)
from src.ai.draft import bot
_init=bot.Mind.__init__
def cheat(self,g,seat,level,dice,clock=time.monotonic,*,dealt=False): _init(self,g,seat,level,dice,clock,dealt=dealt or bool(level.get('cheat')))
bot.Mind.__init__=cheat
_re=D=None
class Pl:
    def __init__(s,seat,lv,dice,clock): s.p=player.Player(seat,lv,dice,clock); s.w=lv.get('weights','')
    def move(s,g): put(s.w); return s.p.move(g)
old=P.level_of
def level_of(t):
    a,_,w=t.partition('@'); return old(a)|({'weights':w} if w else {})
P.level_of=level_of; P.Player=Pl
if __name__=='__main__':
    P.main(sys.argv[1:])
