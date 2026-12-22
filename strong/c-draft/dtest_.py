"""How much of a drafted deck's strength does the sum of its ratings miss, and can testing builds find it?
dtest.py PODS PROCS GAMES: for each pod, candidate decks of seat 0's pool, each played GAMES quick matches against each of the three others."""
import sys, os, random, statistics as S, time, json, math
sys.path.insert(0, '.')
from multiprocessing import Pool
from src.ai.draft.drafter import *
from src.ai.draft.drafter import HARD, _choose
from src.ai.draft import quick
from src.cards.cube import CUBE, colour_of
from src.engine import draft_run as R, draft_core as D
def won(a, b, seed):
    """one deal, a first; the winner's index"""
    g = D.new_game((a, b), seed); g.quiet = None; dice = random.Random(seed)
    while g.over is None and g.ask is not None and g.turn < 60: D.apply(g, quick.move(g, dice))
    return .5 if g.over is None or g.over not in (0, 1) else 1.0 - g.over
def rate(deck, foes, n, seed):
    t = 0.0
    for k in range(n):
        for i, f in enumerate(foes):
            t += won(deck, f, seed + 977 * k + i) + 1 - won(f, deck, seed + 977 * k + i)
    return t / (2 * n * len(foes))
def one(job):
    p, n = job; t = time.time()
    pod = R.Pod(R.deal_packs(p, CUBE, colour_of), [Drafter(f'{p} {k}', eye=HARD) for k in 'abc']); me = Drafter(f'{p} me', taste=0.0, eye=HARD)
    while not pod.done:
        names = me.choose(pod.pack, min(pod.take, len(pod.pack)), pod.part, pod.number); pod.pick(names); [me.take(x) for x in names]
    foes = [whole(*best_deck(o.pool)[:2]) for o in pod.others]
    pool = pod.pool; out = []
    ranked = sorted(((best_deck(pool, two)[2], two) for two in PAIRS), reverse=True)
    for worth, two in ranked[:3]:
        spells, lands, w = best_deck(pool, two); out.append(('pair', w, two, spells, lands))
    w0, two = ranked[0]; spells, lands, _ = best_deck(pool, two)
    able = [x for x in pool if set(COLOURS[x]) <= set(two) and x not in spells]
    score = lambda x: HARD.worth[x]
    low = sorted(spells, key=score)[:3]; high = sorted(able, key=score, reverse=True)[:3]
    for a in low:
        for b in high:
            s = [x for x in spells if x != a] + [b]; out.append(('swap', w0 + score(b) - score(a), two, s, lands_for(s, two)))
    s = [x for x in spells if x != low[0]]; out.append(('18 lands', w0, two, s, lands_for(s, two)))
    if high: s = spells + [high[0]]; out.append(('16 lands', w0, two, s, lands_for(s, two)))
    rows = [(k, w, rate(whole(s, l), foes, n, 1000 * p), rate(whole(s, l), foes, n, 1000 * p + 500009)) for k, w, _, s, l in out]
    return p, rows, S.mean(best_deck(o.pool)[2] for o in pod.others), time.time() - t
if __name__ == '__main__':
    N, procs, n = map(int, sys.argv[1:4])
    with Pool(procs) as pool, open('/tmp/strong/dtest.jsonl', 'w') as f:
        got = []
        for r in pool.imap_unordered(one, [(p, n) for p in range(N)]):
            got.append(r); f.write(json.dumps(r) + '\n'); f.flush()
            if len(got) % 5 == 0 or len(got) == N:
                m = len(got); base = [r[1][0][3] for r in got]
                def gain(kinds): 
                    d = []
                    for _, rows, _, _ in got:
                        c = [x for x in rows if x is rows[0] or x[0] in kinds]; b = max(c, key=lambda x: x[2]); d.append(b[3] - rows[0][3])
                    return f'{100*S.mean(d):+.1f} (+-{196*(S.stdev(d) if len(d) > 1 else 0)/m**.5:.1f})'
                noise = 100 * math.sqrt(.25 / (6 * n))
                res = [(r[1][0][1] - r[2], r[1][0][3]) for r in got]
                print(f'{m} pods: first deck wins {100*S.mean(base):.1f}, sd {100*S.pstdev(base):.1f} (noise {noise:.1f}); picking the best of a test: pairs {gain(["pair"])}, swaps {gain(["swap"])}, lands {gain(["18 lands","16 lands"])}, all {gain(["pair","swap","18 lands","16 lands"])}; {S.mean(r[3] for r in got):.0f} s a pod', flush=True)
