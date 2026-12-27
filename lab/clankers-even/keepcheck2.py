import sys, os, json, random
sys.path.insert(0, sys.argv[1])
from src.engine import clankers_core as C
from src.ai.clankers import bot as B, judge as J
C.catalog(); new = json.loads(J.FILE.read_text()); print(B.__file__.split('/')[-1])
old = {**new, 'keep.Workshop Sprinkler against mirth': 19.7, 'keep.Repair Subroutine against mirth': -2.8}
a, b = J.Judge(old), J.Judge(new)
for n in ('Workshop Sprinkler', 'Repair Subroutine'): print(n, a.kept(C.card(n), 'mirth'), b.kept(C.card(n), 'mirth'))
s = C.new_game(1, 'bulwark', 'mirth'); print('core.ai', [q.core.ai for q in s.seats], [(l, getattr(B, l).foe, getattr(B, l).reply) for l in ('QUICKER', 'REGULAR', 'HARD')])
import collections
for lv in ('QUICKER', 'HARD'):
    d = has = 0; what = collections.Counter()
    for seed in range(200):
        s = C.new_game(seed, 'bulwark', 'mirth'); s.log = None; first = C.to_move(s); ends = []
        hand = [c.name for _, c in C.in_hand(s, 0)]; has += 'Repair Subroutine' in hand or 'Workshop Sprinkler' in hand
        for j in (a, b):
            t = C.clone(s); x = B.Bot(C.SEATS[0], getattr(B, lv), random.Random(5), j)
            back = []
            while (w := C.to_move(t)) and w == (0, 'mulligan'):
                m = x._opening(t)
                if m[0] == 'keep': break
                back.append(t.names[m[1]].name); C.do(t, m)
            ends.append(sorted(back))
        if ends[0] != ends[1]: d += 1; what[tuple((collections.Counter(ends[0]) - collections.Counter(ends[1])).elements()), tuple((collections.Counter(ends[1]) - collections.Counter(ends[0])).elements())] += 1
    print(lv, first, 'hands with either', has, 'kept otherwise', d, what.most_common(4))
