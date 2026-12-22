"""How good the best line offered is, by many tries: the lines as they were, grown, and grown much wider.  regret.py SECONDS PROCS"""
import sys, os, random, time; sys.path.insert(0, os.getcwd())
from multiprocessing import Pool
from src.ai.yugioh import bot as B, guide as G
from src.ai.yugioh.port import new_game
from src.cards.yugioh.core_decks import DECKS
from src.engine import yugioh_core as Y
NAMES = sorted(DECKS); M = B.Mind(tries=60)
SETS = {'old': (0, 1, 10, 8), 'grown': (1, 2, 10, 8), 'grown3': (1, 3, 20, 10), 'wide': (1, 6, 40, 24)}
def match(seed):
    rng = random.Random(seed); a, b = rng.choice(NAMES), rng.choice(NAMES); d = new_game(DECKS[a], DECKS[b], seed).duel; d.log = None; at = []
    while d.over is None and d.turn < 100:
        if d.ask.kind == 'main' and len(Y.moves(d)) > 2: at.append(d.copy())
        mv = Y.moves(d); Y.take(d, mv[0] if len(mv) == 1 else B.think(d, d.ask.seat, rng, M))
    if len(at) < 3: return []
    out = []
    for p in rng.sample(at, 2):
        s = p.ask.seat; row = {}; memo = {}
        def val(l):
            if l not in memo: memo[l] = [G.fares(p, s, l, 9000 + i, plain=True) for i in range(600)]
            return memo[l]
        for name, (grow, stems, looks, count) in SETS.items():
            G.STEMS, G.LOOKS = stems, looks; t = time.process_time(); ls = G.turns(p, s, random.Random(seed), count, lambda: False, grow=bool(grow)); t = time.process_time() - t
            best = max(ls, key=lambda l: sum(val(l)[:300])); row[name] = (sum(val(best)[300:]) / 300, len(ls), t)
        out.append((a, row))
    return out
if __name__ == '__main__':
    lim = float(sys.argv[1]); t0 = time.time(); rows = []
    with Pool(int(sys.argv[2])) as pool:
        for r in pool.imap_unordered(match, range(5000, 9000)):
            rows += r
            if time.time() - t0 > lim: pool.terminate(); break
    n = len(rows); print(n, 'positions')
    for k in SETS:
        df = [r[k][0] - r['old'][0] for _, r in rows]; m = sum(df) / n; sd = (sum((x - m) ** 2 for x in df) / n / n) ** .5
        print(f"{k:8s} best line {100*sum(r[k][0] for _, r in rows)/n:.2f}%  v old {100*m:+.2f} (+-{200*sd:.2f})  lines {sum(r[k][1] for _, r in rows)/n:.1f}  {sum(r[k][2] for _, r in rows)/n:.2f} s; worse than 3 points left out: {sum(x > .03 for x in df)}")
