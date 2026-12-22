# How often a preview states as certain something the real move then contradicts.
import sys,random; sys.path.insert(0,'.')
from src.table.game import Setup
from src.table.games.cats import GAME
from src.table.match import Match, UNSURE, agreed
from src.engine import cat_house as E
from src.engine.cat_house import *
from src.ai.cat_house.port import covered
from src.ai.cat_house.port import SEATS
import itertools
import src.table.match as M, inspect
from src.cards.cats.house import DECKS
names=list(DECKS); rng=random.Random(5)
class S: pass
stat={'blanket':[0,0,0],'friend':[0,0,0]}

def board(g,s): return GAME.board(g,s)
def keys(b): return {f"{w}.{k}":b[w][k] if k!='points' else b[w][k] for w in('you','foe') for k in('score','better','counts')}
ds=[DECKS[n] for n in names]
for i in range(1500):
    a,b=rng.sample(ds,2)
    h=E.deal(((a.head,tuple(a.cats) if hasattr(a,'cats') else tuple(a.cards)),(b.head,tuple(b.cats) if hasattr(b,'cats') else tuple(b.cards))),rng.randrange(10**6),rng.randrange(2))
    while h.phase!=E.OVER:
        side=E.to_move(h); mv=rng.choice(E.legal(h)); before=h.copy()
        if h.phase==E.ANSWER:
            cov=covered(h,side); friend=h.cats[h.trick.lead].name=='The Magnificent Bartholomew'
            kind='blanket' if cov else 'friend' if friend else None
            if kind:
                bs=[]
                for k in range(3):
                    w=before.copy(); E.redeal(w,side,random.Random(rng.random())); E.play(w,mv); bs.append(keys(board(w,GAME.port.seats[side] if hasattr(GAME.port,'seats') else SEATS[side])))
                E.play(h,mv); real=keys(board(h,SEATS[side])); ag=agreed(bs)
                stat[kind][0]+=1
                def wrong(p,r):
                    if p==UNSURE: return False
                    if isinstance(p,dict): return any(wrong(p[x],r[x]) for x in p)
                    return p!=r
                stat[kind][1]+=wrong({k:ag[k] for k in ag if k.endswith('score')},real)
                stat[kind][2]+=wrong(ag,real); continue
        E.play(h,mv)
print(stat)
