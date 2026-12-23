import sys; sys.path.insert(0,'.')
from tests.table.test_hearthstone import *
game, me, foe = table("Mage", "Hunter")
lay(game, foe, "old_river", "horned_king", "aimed_shot")
g=game.core
print(g.active, me, foe)
for h in (0,29,30,99):
    g.sides[me].hurt=h; y=GAME.board(game,"p1")["you"]; print(h, g.sides[me].life, y["threat_from_their_hearth"], y["life"] if "life" in y else None)
