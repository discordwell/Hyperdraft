import sys, os, json, random
sys.path.insert(0, os.path.expanduser('~/lab/clankers-even/cc/x10'))
from src.engine import clankers_core as C
from src.ai.clankers import bot as B, judge as J
C.catalog(); new = json.loads(J.FILE.read_text())
old = {**new, 'keep.Workshop Sprinkler against mirth': 19.7, 'keep.Repair Subroutine against mirth': -2.8}
print({k: new[k] for k in old if old[k] != new[k]})
diff = {}; tot = 0
for lv in ('QUICKER', 'REGULAR', 'HARD'):
    n = d = 0
    for seed in range(120):
        s = C.new_game(seed, 'bulwark', 'mirth'); s.log = None
        out = []
        for numbers in (old, new):
            t = C.clone(s); moves = []; b = B.Bot(C.SEATS[0], getattr(B, lv), random.Random(5), J.Judge(numbers)); k = 0
            first = C.to_move(t)
            while (w := C.to_move(t)) is not None and w[1] not in ('main', 'block', 'fight') and w[0] == 0 and k < 12:
                m = b.move(t) if hasattr(b, 'move') else b.choose(t)
                moves.append(m); C.do(t, m); k += 1
            out.append(moves)
        n += 1; d += out[0] != out[1]
    print(lv, 'first phase', first, 'hands', n, 'kept otherwise', d, out[1][:3])
