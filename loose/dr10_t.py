import sys; sys.path[:0]=['.','tests']
from draft.test_table import *
t = Table(Scene(hand=("Banisher Priest",), theirs=("Vorstclaw",), colours="WR"))
t.do("Cast Banisher Priest")
for _ in range(4):
    a=t.board["ask"]; print(a, [(m.id,m.label,m.targets) for m in t.moves().values()])
    if a["kind"]=="main": break
    t.do("pass")
