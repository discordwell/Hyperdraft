import sys, os, random, time; sys.path.insert(0, os.getcwd()); sys.path.insert(0, os.path.join(os.getcwd(), '../..'))
import pos310 as P, guest as GG
from src.table import thinking
from src.ai.yugioh import guide as G, judge
from src.engine import yugioh_core as Y
m, c = GG.open_('burn', 'goat', 5); d = P.make(); d.ask = Y.Ask(0, 'main', None)
m.game.duel = d; print(c.report()[:1500]); rules = m.rules if hasattr(m, 'rules') else None

from src.table.match import Match
try: print(thinking.think(c, 4.0)[:2500])
except Exception as e: print(repr(e))
E = ('end', '', ())
for name, line in P.lines(d).items():
    for k in (100, 1000):
        for start in (0, 7_000_000, 123456789):
            v = [G.fares(d, 0, line, start + i) for i in range(k)]; print(name, k, start, f'{100*sum(v)/k:.1f}', end=' | ')
    print()
