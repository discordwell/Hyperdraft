import sys; sys.path.insert(0,'~/wt/strong-yugioh')
from tests.table.test_yugioh_guest import *
drawn = ["Mystic Tomato", "Raiza the Storm Monarch", "Cyber Dragon", "Dekoichi the Battlechanted Locomotive", "Heavy Storm", "Soul Exchange"]
s = Scene(theirs=["Blue-Eyes White Dragon", "Sangan/set"], hand=["Brain Control", "Mirror Force", "Kuriboh", "Gravekeeper's Spy", "Pot of Greed"], deck=drawn, their_hand=["Luster Dragon", "Spear Dragon"], their_deck=["Heavy Storm", "Decoy Dragon", "Masked Dragon"])
match, chair = at_the_table(s)
for w in best(GAME, match.game, chair.seat, chair.deck, 3, 1): print(f'{100*w.mean:.1f} {w.tries}', '; '.join(a.label for a in w.line))
