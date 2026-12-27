"""gen.py PART SECONDS OUT [bot module file]   Hard against Hard over the served pairs; a line a match."""
import sys, time, json, random, importlib.util
sys.path.insert(0, '~/wt/cats'); sys.path.insert(0, '~/lab/cats-sure')
from src.ai.cats import registry as R
from src.ai.cat_house.port import move_of
from src.ai.core.seeds import bot_rng
from src.engine import cat_house as E
import old_bot
part, seconds, out = int(sys.argv[1]), float(sys.argv[2]), sys.argv[3]
stop = time.time() + seconds
pairs = [p for p in R.pairings() if p[0] != p[1]]
k = part + (int(sys.argv[4]) if len(sys.argv) > 4 else 0)
with open(out, 'w') as f:
    while time.time() < stop:
        seed = 50000 + k
        a, b = pairs[(k * 7) % len(pairs)]
        k += 3
        m = R.build_match(seed, a, b, lambda s: old_bot.Bot(s, 'hard', bot_rng(seed * 2 + 1)), lambda s: old_bot.Bot(s, 'hard', bot_rng(seed * 2 + 2)))
        h, moves, took = m.game, [], []
        while h.phase != E.OVER:
            s = E.to_move(h)
            t = time.perf_counter()
            mv = move_of(h, m.bots[f'p{s+1}'].decide(h, None, None))
            took.append(round(time.perf_counter() - t, 4))
            E.play(h, mv); moves.append(mv)
        f.write(json.dumps({'seed': seed, 'a': a, 'b': b, 'moves': moves, 'took': took, 'score': [E.score(h, 0), E.score(h, 1)]}) + '\n'); f.flush()
