"""same.py N   random walks through every kind of move, played twice from clones: prints a digest (compare plain and compiled)."""
import sys, random, hashlib
sys.path.insert(0, sys.argv[1]); N = int(sys.argv[2])
from src.ai.scp import registry as R, quick, bot, value
from src.ai.scp.port import redeal, HAND, PORT
h = hashlib.sha256(); moves = 0; kinds = {}
for k in range(N):
    a, b = R.pairings()[k % len(R.pairings())]
    m = R.build_match(k, a, b, lambda s: None, lambda s: None); s = m.game.site; r = random.Random(k)
    wild = (k % 4) * .3
    while s.over is None:
        ms = s.moves(); assert ms
        mv = r.choice(ms) if r.random() < wild else quick.pick(s, r)
        w = s.clone(); redeal(w, s.to_move()[0], random.Random(moves)); 
        if moves % 7 == 0: h.update(repr(round(bot.play_on(w, random.Random(moves), s.turn + 2), 9)).encode()); h.update(repr([bot.same(s, x) for x in bot.choices(s)]).encode())
        c = s.clone(); c.do(mv); s.do(mv); moves += 1; kinds[mv[0]] = kinds.get(mv[0], 0) + 1
        f = lambda s: repr((s.rng, s.turn, s.seat, s.acts, s.money, s.score, s.hand, s.deck, s.gone, s.won, s.table, sorted(s.shut), sorted(s.seen), sorted(s.plus.items()), [(x.card, x.heat, x.doors, x.laid, x.moved) for x in s.cells], s.over, s.asks, s.run and (s.run.at, s.run.path, s.run.heat, s.run.purse)))
        assert f(c) == f(s); h.update(f(s).encode())
print(N, moves, h.hexdigest()[:16], dict(sorted(kinds.items())))
