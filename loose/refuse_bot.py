import sys; sys.path.insert(0,'.'); sys.path.insert(0,'tests/table')
from test_hearthstone import *
for cls,key in (("Priest","last_rites"),("Warrior","hammer_ring")):
  for level in ("regular","hard"):
    for other in ("temple_guardian","silver_lancer"):
        game, me, _ = table(cls)
        l=stand(game, me, "lantern_goblin"); b,_=hold(game, me, key, other)
        game.core.sides[me].mana = CARDS[other].cost-1
        print(cls,level,other,b,bots_turn(game,me,cls,level), [(m.key,m.hp) for m in game.core.sides[me].board])
