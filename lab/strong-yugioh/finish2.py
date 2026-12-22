"""What a line that stops half-way is worth when the rest of the turn is played by better players than the quick one.  finish.py SECONDS PROCS"""
import sys, os, random, time, math, collections; sys.path.insert(0, os.getcwd())
from multiprocessing import Pool
from src.ai.yugioh import bot as B, guide as G, sense, judge
from src.ai.yugioh.port import new_game
from src.cards.yugioh.core_decks import DECKS
from src.engine import yugioh_core as Y
NAMES = sorted(DECKS); M = B.Mind(tries=60)
HOW = {'quick': None, 't60,3': B.Mind(tries=60)}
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
    for p in rng.sample(at, min(8, len(at))):
        s = p.ask.seat; ls = G.turns(p, s, random.Random(seed), 8, lambda: False)
        stops = [l for l in ls if l[-1][0] in ('play', 'pick', 'flip', 'use', 'summon', 'call')]; ends = []
        for kind, group in (('stops', stops[:2]), ('ends', ends[:1])):
            for l in group:
                row = {}
                for h, mind in HOW.items():
                    t = time.process_time(); k = 400 if h != 't60,3' else 50; row[h] = (sum(fares(p, s, l, 100 + i, mind) for i in range(k)) / k, (time.process_time() - t) / k)
                
                w = G.follow(G.dealt(p, s, random.Random(1)), s, l, random.Random(1), lambda n: None)[1]
                out.append((l[-1][0], p.name.get(l[-1][1], '?') if p.side(l[-1][1]) in (s, -1) or True else '?', w.phase, w.summoned, len(w.hand[s]), len(l), row['quick'][0], row['t60,3'][0] - row['quick'][0]))
    return out
if __name__ == '__main__':
    t0 = time.time(); rows = []
    with Pool(int(sys.argv[2])) as pool:
        for r in pool.imap_unordered(match, range(15000, 19000)):
            rows += r
            if time.time() - t0 > float(sys.argv[1]): pool.terminate(); break
    import json; json.dump(rows, open('/tmp/strong-yugioh-finish.json', 'w')); print(len(rows), 'lines')
    def show(name, key):
        g = collections.defaultdict(list)
        for r in rows: g[key(r)].append(r[7])
        print(name, '; '.join(f"{k} {100*sum(v)/len(v):+.1f} (+-{200*(sum(x*x for x in v)/len(v)/len(v))**.5:.1f}) of {len(v)}" for k, v in sorted(g.items(), key=lambda x: -len(x[1]))[:14]))
    show('all', lambda r: ''); show('verb', lambda r: r[0]); show('card', lambda r: r[1]); show('phase', lambda r: r[2]); show('summoned', lambda r: r[3]); show('hand', lambda r: min(r[4], 7)); show('chance', lambda r: int(r[6] * 5) / 5)
