"""Every question of the eight decks that may be answered with nothing, and every yes or no: its type, its words, how it is answered."""
import sys, random, re; sys.path.insert(0,'.')
from src.table.game import Setup
from src.table.games.mtg import GAME, DECKS
from src.table.match import Match
seen={}
def look(m):
    c=m.now.game.state.pending_choice
    if c is None or m.turn_of!='you': return
    ls=[a.label for a in m.legal() if a.kind in('choose','done','mark') and not a.targets]
    if c.min_choices==0 or any(isinstance(o,bool) for o in c.options) or ls:
        k=(c.choice_type,re.sub(r'\d+','N',c.prompt)); 
        if k not in seen: seen[k]=(m.id,c.min_choices,c.max_choices,len(c.options),ls[:5])
def go(seed, limit=300):
    r=random.Random(seed); decks=tuple(r.sample(sorted(DECKS),2))
    m=Match(f'm{seed}',Setup('mtg',decks,0,'regular',seed),GAME)
    for _ in range(limit):
        while m.foe_step(): pass
        if m.turn_of is None: break
        look(m)
        mv=[a for a in m.legal() if not a.disabled_reason and a.kind not in ('stop','hold','mana','home','unguard','drop')] or [a for a in m.legal() if not a.disabled_reason]
        a=r.choice(mv)
        if a.kind in('pass','combat') or a.id=='go:end' and len(mv)>1 and r.random()<.8: a=r.choice(mv)
        m.act(a.id)
a,b=map(int,sys.argv[1:3])
for s in range(a,b): go(s)
for k,v in sorted(seen.items(),key=str): print(k,v)
