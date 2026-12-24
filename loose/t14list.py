import sys; sys.path.insert(0,'~/lab/table14'); sys.path.insert(0,'.')
import scenes_pokemon as S
from src.table.game import Setup
from src.table.match import Match
from collections import Counter
for d in ('Miraidon','Gardevoir','Chien-Pao'):
  g=S.core(type('D',(),{'game':Match('0'*16,Setup('pokemon',(d,'Dragapult'),0,'regular',1)).game})) if False else None
  m=Match('0'*16,Setup('pokemon',(d,'Dragapult'),0,'regular',1)); print([a for a in dir(m) if not a.startswith('__')][:40]) if d=='Miraidon' else None
  g=m.table.game if hasattr(m,'table') else m.game
  g=getattr(g,'game',g)
  print(d, sorted({(c.name, c.ability.name if c.ability else '', tuple(a.name for a in (c.attacks or ()))) for c in (g.cards[x] for x in [*g.seats[0].deck,*g.seats[0].hand,*g.seats[0].prizes]) if c.hp}))
