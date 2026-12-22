import sys, time, random
sys.path.insert(0, sys.argv[1])
from src.ai.scp import registry, quick, port, win
from src.ai.scp.port import SEATS, Game
from src.table.game import table_game
print("compiled", win.__file__.endswith(".so"))
R = table_game("scp")
n0, n1, sec = int(sys.argv[2]), int(sys.argv[3]), 1.2
out = []
for seed in range(n0, n1):
    game = registry.build_match(seed, *registry.pairings()[seed * 5 % 16], lambda s: None, lambda s: None).game
    r = random.Random(seed); k = 0
    while game.site.over is None:
        s = game.site; k += 1
        if k > 20 and r.random() < .08 and s.to_move()[1] in ("main", "door", "last", "close"):
            seat = SEATS[s.to_move()[0]]
            t = time.monotonic(); L = R.lines(game, seat, "", sec, k); d = time.monotonic() - t
            out.append((round(d, 2), seed, k, seat, s.to_move()[1], len(L), max(map(len, L), default=0)))
        s.do(r.choice(s.moves()) if r.random() < .15 else quick.pick(s, r)); game.read = None
out.sort(reverse=True)
print(len(out), "positions; asked", sec, "s; worst", out[:8]); print("over 1.5x:", sum(o[0] > 1.8 for o in out), "median", out[len(out)//2][0])
