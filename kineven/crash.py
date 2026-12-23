import sys, random, traceback
sys.path.insert(0, '~/wt/kin-balance')
from src.engine import kindling_core as C
from src.ai.kindling import bot as B, win as W
from src.ai.kindling.port import SEATS, new_game
seed, a, b, first = 1018, 'dawn', 'storm', 0
order = (first, 1 - first); g = new_game(tuple((a, b)[s] for s in order), seed); st = g.st
ms = [B.Bot(SEATS[i], B.HARD, random.Random(seed * 2 + 1 + i)) for i in (0, 1)]
able = W._able
def seen(st, me):
    try: return able(st, me)
    except IndexError:
        s, f = st.sides[me], st.sides[1 - me]
        print('me', me, 'active', st.active, 'to_move', C.to_move(st), 'phase', st.phase, 'ending', st.ending, 'turn', st.turn, 'my front', s.front.form.name, 'their front', f.front and f.front.form.name, 'moves', [m.kind for m in C.moves(st)][:6]); raise
W._able = seen
while st.winner is None:
    i = C.to_move(st)[0]
    try: m = ms[i].move(st)
    except IndexError:
        s = st.sides[i]; print('AT turn', st.turn, 'bot', i, 'front', s.front.form.name, 'hand', [c.name for _, c in s.hand], 'phase', st.phase, st.ending); traceback.print_exc(limit=-5); break
    C.do(st, m)
else: print('no crash', st.winner)
