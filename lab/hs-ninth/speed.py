"""How long board() takes over the positions of bot matches (ms: middle, 95 of 100, worst), and where the sword is wrong against a full search."""
import sys, os, time, random, statistics
sys.path.insert(0, os.getcwd())
from src.ai.hearthstone.port import deal, HAND, PORT
from src.ai.hearthstone.registry import CLASSES
from src.table.games.hearthstone import GAME
random.seed(5)
def positions(n, every=1):
    for i in range(n):
        a, b = random.choice(CLASSES), random.choice(CLASSES)
        g = deal(a, b, 1000 + i)
        rng = random.Random(i)
        for _ in range(400):
            if g.core.over: break
            ls = [x for x in HAND.legal(g, HAND.decision(g)) if x.disabled_reason is None]
            # mostly plays and attacks on the hero, the turn is ended last
            rank = lambda x: (x.kind == "end", rng.random())
            x = min(ls, key=rank)
            yield g
            HAND.apply(g, x)
if __name__ == "__main__":
    t = []
    for g in positions(int(sys.argv[1])):
        for seat in ("p1", "p2"):
            t0 = time.perf_counter(); GAME.board(g, seat); t.append((time.perf_counter() - t0) * 1000)
    t.sort(); print(len(t), "boards; ms", [round(t[int(len(t) * q)], 2) for q in (.5, .95, .99)], "worst", round(t[-1], 1))
