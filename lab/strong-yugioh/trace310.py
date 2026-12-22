import sys, os, random; sys.path.insert(0, os.getcwd()); sys.path.insert(0, os.path.join(os.getcwd(), '../..'))
import pos310 as P
from src.ai.yugioh import guide as G, judge, sense
from src.engine import yugioh_core as Y
d = P.make(); d.ask = Y.Ask(0, 'main', None); L = P.lines(d)
for name in sys.argv[2:]:
    for seed in range(int(sys.argv[1])):
        rng = random.Random(seed); n = G.dealt(d, 0, rng); n.log = []; until = d.turn + 3
        for m in L[name]:
            if m not in Y.moves(n, every=True): break
            Y.take(n, m)
            if not G.let(n, 0, rng): break
        sense.play_out(n, rng, until)
        print('==', name, seed, f'{judge.chance(n, 0):.2f}', 'lp', n.lp, 'over', n.over, 'hands', [d_.__len__() for d_ in n.hand], 'mine', [x and x.card.name for x in n.field[0] + n.back[0] if x], 'theirs', [x and x.card.name for x in n.field[1] + n.back[1] if x])
        for e in n.log: print('   ', *[n.name.get(x, x) if isinstance(x, str) else x for x in (e if isinstance(e, tuple) else (e,))])
