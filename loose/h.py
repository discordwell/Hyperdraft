import sys; sys.path[:0]=['.','tests']
from tests.draft.test_table import *
t = Table(Scene(mine=("Hypnotic Specter",), their_hand=["Island", "Swamp"], colours="B"))
for _ in range(6):
    print(t.game.g.step, len(t.game.g.hand[1]), [(a.id,a.label) for a in t.moves().values()][:8])
    k=[a for a in t.moves().values() if a.id.startswith(('send','go','pass','["pass'))]
    if not k: break
    t.do(k[0].id)
