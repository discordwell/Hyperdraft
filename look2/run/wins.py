"""How long the two unclocked searches take where a match is close: scores moved up to the edge."""
import sys, time, random
sys.path.insert(0, sys.argv[1])
from src.ai.scp import registry, quick, win
from src.ai.scp.bot import choices
from src.engine.scp_core import TARGET
from src.ai.scp.port import SEATS, Game
from src.table.game import table_game
print("compiled", win.__file__.endswith(".so"))
R = table_game("scp"); N = 1500
one, whole = [], []
t_end = time.monotonic() + 95
for seed in range(int(sys.argv[2]), 10**6):
    if time.monotonic() > t_end: break
    game = registry.build_match(seed, *registry.pairings()[seed * 5 % 16], lambda s: None, lambda s: None).game
    r = random.Random(seed); k = 0
    while game.site.over is None and time.monotonic() < t_end:
        s = game.site; k += 1
        if k > 20 and r.random() < .1:
            w = s.clone(); me = w.to_move()[0]
            for side in (0, 1): w.score[side] = max(w.score[side], TARGET[side] - r.randint(1, 4))
            w.money = [r.choice([m, 15, 30]) for m in w.money]
            if r.random() < .5: w.seen.update(c.card for c in w.cells if c.card >= 0)
            for side in (0, 1):
                for _ in range(r.randint(0, 5)):
                    if w.deck[side]: w.hand[side].append(w.deck[side].pop())
            t = time.monotonic(); win.winning(w, me, N); a = time.monotonic(); win.staying(w, me, choices(w), N); b = time.monotonic()
            one.append((round(b - t, 3), round(a - t, 3), seed, k, SEATS[me]))
            t = time.monotonic(); L = R.lines(Game(w), SEATS[me], "", 1.2, k); d = time.monotonic() - t
            whole.append((round(d, 2), seed, k, SEATS[me], len(L), max(map(len, L), default=0)))
        s.do(r.choice(s.moves()) if r.random() < .15 else quick.pick(s, r))
one.sort(reverse=True); whole.sort(reverse=True)
print(len(one), "win+stay worst", one[:5], "median", one[len(one)//2][0])
print("lines (asked 1.2 s) worst", whole[:8], "over 1.8 s:", sum(x[0] > 1.8 for x in whole))
