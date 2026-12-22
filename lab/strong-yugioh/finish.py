"""What a line that stops half-way is worth when the rest of the turn is played by better players than the quick one.  finish.py SECONDS PROCS"""
import sys, os, random, time, math, collections; sys.path.insert(0, os.getcwd())
from multiprocessing import Pool
from src.ai.yugioh import bot as B, guide as G, sense, judge
from src.ai.yugioh.port import new_game
from src.cards.yugioh.core_decks import DECKS
from src.engine import yugioh_core as Y
NAMES = sorted(DECKS); M = B.Mind(tries=60)
HOW = {'quick': None, 't4,1': B.Mind(tries=4, ahead=1), 't12,1': B.Mind(tries=12, ahead=1), 't12,2': B.Mind(tries=12, ahead=2), 't60,3': B.Mind(tries=60)}
def fares(d, seat, line, seed, mind):
    rng = random.Random(seed); n = G.dealt(d, seat, rng)
    for m in line:
        if n.over is not None or n.ask.seat != seat or m not in Y.moves(n, every=True): break
        Y.take(n, m)
        if not G.let(n, seat, rng): break
    if mind is not None:
        while n.over is None and n.turn == d.turn: Y.take(n, B.think(n, seat, rng, mind) if n.ask.seat == seat else sense.quick(n, rng))
    sense.play_out(n, rng, d.turn + 3); return judge.chance(n, seat)
def match(seed):
    rng = random.Random(seed); a, b = rng.choice(NAMES), rng.choice(NAMES); d = new_game(DECKS[a], DECKS[b], seed).duel; d.log = None; at = []
    while d.over is None and d.turn < 100:
        if d.ask.kind == 'main' and len(Y.moves(d)) > 2: at.append(d.copy())
        mv = Y.moves(d); Y.take(d, mv[0] if len(mv) == 1 else B.think(d, d.ask.seat, rng, M))
    out = []
    for p in rng.sample(at, min(2, len(at))):
        s = p.ask.seat; ls = G.turns(p, s, random.Random(seed), 8, lambda: False)
        stops = [l for l in ls if l[-1][0] != 'end']; ends = [l for l in ls if l[-1][0] == 'end']
        for kind, group in (('stops', stops[:2]), ('ends', ends[:1])):
            for l in group:
                row = {}
                for h, mind in HOW.items():
                    t = time.process_time(); k = 100 if h != 't60,3' else 60; row[h] = (sum(fares(p, s, l, 100 + i, mind) for i in range(k)) / k, (time.process_time() - t) / k)
                out.append((kind + ' ' + l[-1][0], row))
    return out
if __name__ == '__main__':
    t0 = time.time(); rows = []
    with Pool(int(sys.argv[2])) as pool:
        for r in pool.imap_unordered(match, range(15000, 19000)):
            rows += r
            if time.time() - t0 > float(sys.argv[1]): pool.terminate(); break
    kinds = collections.Counter(k for k, _ in rows)
    for k, n in kinds.most_common():
        x = [r for q, r in rows if q == k]; print(k, n, ' '.join(f"{h} {100*sum(r[h][0] - r['quick'][0] for r in x)/n:+.1f} (+-{200*(sum((r[h][0] - r['quick'][0])**2 for r in x)/n/n)**.5:.1f}) {1000*sum(r[h][1] for r in x)/n:.2f} ms;" for h in HOW))
