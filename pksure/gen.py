"""gen.py OUT --bot SPEC --other SPEC --seconds S --procs P [--start N] [--clock]: matches kept move by move (a, b, seed, moves, ms)."""
import argparse, itertools, json, multiprocessing as mp, os, random, sys, time
sys.path.insert(0, os.getcwd()); sys.path.insert(0, os.path.join(os.getcwd(), 'scripts'))
argv, sys.argv = sys.argv[1:], sys.argv[:1]
import pokemon_lab as L
from src.ai.core.seeds import seed_for
from src.table.patience import Patience, on_the_clock
from src.engine import pokemon_core as C
def play(a, b, seed, bots, clock):
    match = L.registry.build_match(seed, a, b, *bots)
    g, moves, ms = match.game, [], []
    pat = {}
    if clock:
        for s in L.SEATS:
            pat[s] = Patience('hard'); on_the_clock(match.bots[s], pat[s])
    last = None
    while (d := L.PORT.decision(g)) is not None and g.turn < L.LAST_TURN:
        if clock and last != d.seat: pat[d.seat].begin()
        last = d.seat
        t = time.perf_counter()
        act = match.bots[d.seat].decide(g, d, L.PORT)
        ms.append(round(1000 * (time.perf_counter() - t), 1))
        moves.append(act.id)
        L.PORT.apply(g, act)
    return dict(a=a, b=b, seed=seed, winner=g.winner, cause=g.cause, turns=g.turn, moves=moves, ms=ms)
def work(ask, k):
    X, Y = L.maker(ask.bot), L.maker(ask.other or ask.bot)
    pairs = [(a, b) for a in L.D.DECKS for b in L.D.DECKS if a != b]
    random.Random(5).shuffle(pairs)
    until = time.time() + ask.seconds
    with open(ask.out, 'a') as out:
        i = k + ask.start
        while time.time() < until and i < ask.start + ask.most:
            a, b = pairs[(i // 2) % len(pairs)]
            seed, x = seed_for(31, 'sure', i // 2), i % 2
            bots = (X(seed), Y(seed + 1)) if x == 0 else (Y(seed), X(seed + 1))
            r = play(a, b, seed + 7 * i if ask.other is None else seed, bots, ask.clock); r |= dict(x=x, i=i)
            out.write(json.dumps(r) + '\n'); out.flush()
            i += ask.procs
if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('out'); p.add_argument('--bot', default='hard'); p.add_argument('--other')
    p.add_argument('--seconds', type=float, default=60); p.add_argument('--procs', type=int, default=3); p.add_argument('--start', type=int, default=0)
    p.add_argument('--most', type=int, default=10**9); p.add_argument('--clock', action='store_true')
    ask = p.parse_args(argv); open(ask.out, 'w').close()
    ws = [mp.Process(target=work, args=(ask, k)) for k in range(ask.procs)]
    [w.start() for w in ws]; [w.join() for w in ws]
    M = [json.loads(l) for l in open(ask.out)]
    T = sorted(t for m in M for t in m['ms'])
    print(len(M), 'matches', 'turns', sum(m['turns'] for m in M)/len(M), 'decisions', len(T), 'mean ms', sum(T)/len(T), 'p99', T[int(.99*len(T))], 'max', T[-1])
    if ask.other: print('x won', sum(m['winner'] == m['x'] for m in M), 'of', sum(m['winner'] is not None for m in M))
