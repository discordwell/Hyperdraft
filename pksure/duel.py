"""duel.py OUT SPEC SPEC [--seconds S] [--procs 3] [--start N] [--self]: matches of the first against the second, every deal twice with the seats
changed (--self: each against itself in turn). CPU ms of every decision by bot."""
import argparse, json, math, multiprocessing as mp, os, random, sys, time
sys.path.insert(0, os.getcwd()); sys.path.insert(0, os.path.join(os.getcwd(), 'scripts'))
argv, sys.argv = sys.argv[1:], sys.argv[:1]
import pokemon_lab as L
from src.ai.core.seeds import seed_for
def play(a, b, seed, bots):
    match = L.registry.build_match(seed, a, b, *bots); g, moves, ms, sec, last = match.game, [], ([], []), ([], []), None
    while (d := L.PORT.decision(g)) is not None and g.turn < L.LAST_TURN:
        k = L.SEATS.index(d.seat); t = time.process_time(); act = match.bots[d.seat].decide(g, d, L.PORT); t = 1000 * (time.process_time() - t)
        ms[k].append(round(t, 1))
        if last != (g.turn, k): sec[k].append(0.0); last = (g.turn, k)
        sec[k][-1] = round(sec[k][-1] + t, 1)
        moves.append(act.id); L.PORT.apply(g, act)
    return dict(a=a, b=b, seed=seed, winner=g.winner, cause=g.cause, turns=g.turn, moves=moves, ms=ms, sec=sec)
def work(ask, k):
    makers = [L.maker(s) for s in ask.specs]
    pairs = [(a, b) for a in L.D.DECKS for b in L.D.DECKS if a != b]; random.Random(5).shuffle(pairs)
    until = time.time() + ask.seconds
    with open(ask.out, 'a') as out:
        i = k + ask.start
        while time.time() < until:
            a, b = pairs[(i // 2) % len(pairs)]; seed, x = seed_for(37, 'duel', i // 2), i % 2
            who = (x, x) if ask.self else (x, 1 - x)
            r = play(a, b, seed, (makers[who[0]](seed), makers[who[1]](seed + 1))) | dict(i=i, who=who)
            out.write(json.dumps(r) + '\n'); out.flush(); i += ask.procs
def tell(M, specs, same):
    if not same:
        D = [m for m in M if m['winner'] is not None]; w = sum(m['who'][m['winner']] == 0 for m in D); n = len(D); p = w / n
        print(f"{specs[0]} beats {specs[1]}: {w} of {n} = {100*p:.1f} +- {196*math.sqrt(p*(1-p)/n):.1f}; undecided {len(M)-n}")
    for k, s in enumerate(specs):
        T = sorted(t for m in M for j in (0, 1) if m['who'][j] == k for t in m['ms'][j]); S = sorted(t for m in M for j in (0, 1) if m['who'][j] == k for t in m['sec'][j])
        print(f"{s:28} decisions {len(T)} mean {sum(T)/len(T):.1f} p95 {T[int(.95*len(T))]} p99 {T[int(.99*len(T))]} p99.9 {T[int(.999*len(T))]} max {T[-1]} ms; turns {len(S)} mean {sum(S)/len(S):.0f} p99 {S[int(.99*len(S))]:.0f} max {S[-1]:.0f} ms")
if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('out'); p.add_argument('specs', nargs='+'); p.add_argument('--seconds', type=float, default=60); p.add_argument('--procs', type=int, default=3); p.add_argument('--start', type=int, default=0); p.add_argument('--self', action='store_true'); p.add_argument('--sum', action='store_true')
    ask = p.parse_args(argv)
    if not ask.sum:
        open(ask.out, 'w').close(); ws = [mp.Process(target=work, args=(ask, k)) for k in range(ask.procs)]; [w.start() for w in ws]; [w.join() for w in ws]
    tell([json.loads(l) for l in open(ask.out)], ask.specs, ask.self)
