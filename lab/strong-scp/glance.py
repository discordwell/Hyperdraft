"""glance.py TREE   how long the lines of a turn take, and how they look"""
import sys, time, random; sys.path.insert(0, sys.argv[1])
from src.ai.scp import registry as R, quick
from src.ai.scp.port import Game, HAND, PORT
from src.table.game import table_game
from src.table.thinking import best
rules = table_game('scp'); took = []; tries = []; done = 0
for k in range(3):
    m = R.build_match(k, *R.pairings()[k * 5 % 16], lambda s: None, lambda s: None); s = m.game.site; r = random.Random(k); g = m.game
    last = None
    while s.over is None:
        seat, kind = s.to_move()
        if (s.turn, kind) != last and (s.turn % 5 == k or kind != 'main') and len(s.moves()) > 1:
            t = time.time(); f = best(rules, g, ('guards', 'thieves')[seat], '', 4.0, k); took.append(time.time() - t); tries.append(sum(w.tries for w in f))
            if done < 6: print(f"turn {s.turn} {kind} {took[-1]:.2f}s", [(round(w.mean, 2), w.tries, '; '.join(a.label for a in w.line)) for w in f[:3]]); done += 1
        last = (s.turn, kind); s.do(quick.pick(s, r)); g.read = None
print(len(took), 'thoughts', sum(took) / len(took), max(took), 'tries', sum(tries) / len(tries))
