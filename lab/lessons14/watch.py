"""watch.py <game> <n> <seed|-> [you foe]: one tutorial as after_lesson counts it, told"""
import sys; sys.path.insert(0,'~/wt/mend2-kindling')
from tests.table import lesson_play as L
game,n=sys.argv[1],int(sys.argv[2]); seed=None if sys.argv[3]=='-' else int(sys.argv[3]); decks=tuple(sys.argv[4:6]) or None
p=L.play; L.play=lambda *a,**k: p(*a,**{**k,'say':print})
print(L.after_lesson(game,n,seed,decks))
