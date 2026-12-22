import os, sys; os.chdir('~/wt/clankers'); sys.path.insert(0, '.')
from tests.clankers.test_win import *
from src.ai.clankers import win as W
def pos(life, *more):
    s = floor(11, "mirth", "ethos"); s.seats[0].life, s.seats[1].life = life, 1
    for name in ["Tinkerling"] * 8: stand(s, 0, name)
    stand(s, 1, "Subroutine Core"), stand(s, 1, "Subroutine Core"), stand(s, 1, "Loop Engine")
    s.seats[1].spent.append(give(s, 1, "Subroutine Cascade")); s.seats[1].hand.clear(); [stand(s, 0, n) for n in more]; C.do(s, ("end",)); return in_sight(s, 0)
for life in (6, 7, 8, 9, 10, 12):
    d = Danger(1, HARD.sure, lambda: False); w = d.wins(pos(life)); print(life, w, d.lines)
    if not w: continue
    t = C.clone(pos(life, "Joyful Walker"))
    for m in d.lines[0]:
        if m[0] == 'send': break
        C.do(t, m)
    print('   then', t.phase, t.winner, [q.life for q in t.seats], 'through', W.through(t, 1), 'after', W.after(t, 1), [r.card.name for r in t.seats[0].floor])

    print('   blow would', life - W.through(t, 1), '<=', W.after(t, 1), 'cannot attack:', [C.why_no_attack(t, r) for r in t.seats[1].floor])
