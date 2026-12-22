import sys; sys.path.insert(0,'.')
from src.cards.hearth import decks
from src.engine.hearthstone_core import *
g=new_game((decks.deck('Rogue'),decks.deck('Mage')),3)
while g.phase!='main': g.do(Move('done'))
s=g.sides[g.active]; s.mana=9; s.hand=[g.make('first_strike'),g.make('twin_knives'),g.make('red_cut')]
g.summon(1-g.active,'temple_guardian'); 
print('heroes',[x.hero_id for x in g.sides],'foe minion',g.sides[1-g.active].board[0].id)
print([m for m in g.legal() if m.kind=='play'])
g.do(next(m for m in g.legal() if m.kind=='play' and m.src==s.hand[0].id))
print([m for m in g.legal() if m.kind=='play'])
