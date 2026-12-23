"""Plays matches as a person who takes a move at random, and says where a step's board stands later than the next one's."""
import sys, random; sys.path.insert(0,'.')
from collections import Counter
from src.table.game import Setup
from src.table.games.mtg import GAME, DECKS
from src.table.match import Match
seen=Counter(); ORDER=['mulligan','upkeep','draw','main1','begin','attackers','blockers','damage','end_combat','main2','end','cleanup']
def at(b): return (b['turn'], ORDER.index(b['step']))
def go(seed, limit=260):
    r=random.Random(seed); decks=tuple(r.sample(sorted(DECKS),2))
    m=Match(f'm{seed}',Setup('mtg',decks,0,'regular',seed),GAME)
    for _ in range(limit):
        while m.foe_step(): pass
        if m.turn_of is None: break
        mv=[a for a in m.legal() if not a.disabled_reason and a.kind not in ('stop','hold','mana','home','unguard','drop')]
        mv=mv or [a for a in m.legal() if not a.disabled_reason]
        a=r.choice(mv)
        if a.id=='go:end' and len(mv)>1 and r.random()<.6: a=r.choice(mv)
        n=len(m.steps); was=m.steps[-1].board; m.act(a.id)
    for x,y in zip(m.steps,m.steps[1:]):
        if y.kind in ('undo','over','deal'): continue
        if at(x.board)>at(y.board): seen[(x.kind,y.kind)]+=1; print(decks[0][:12],x.n,x.by,x.kind,x.label[:70],at(x.board),'->',y.kind,y.label[:60],at(y.board))
    return len(m.steps)
if __name__=='__main__':
    a,b=map(int,sys.argv[1:3]); print('steps',sum(go(s) for s in range(a,b)), seen)
