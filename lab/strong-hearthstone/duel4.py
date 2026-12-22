"""duel4.py JUDGE OTHER SECS PROCS LEVEL   two judges in the same cheap level, every deal from both seats, every pairing"""
import sys, os, time, random; sys.path.insert(0, os.getcwd())
from multiprocessing import Pool
from pathlib import Path
from src.cards.hearth import decks
from src.engine import hearthstone_core as C
from src.ai.hearthstone import bot as B
from src.ai.hearthstone.judge import Judge
sys.argv_ = sys.argv; a, b, secs, procs, spec = sys.argv[1:6]
D = list(decks.CLASSES)
def level(spec):
    from dataclasses import replace
    name, _, rest = spec.partition(':'); lv = B.LEVELS[name]
    for x in filter(None, rest.split(',')): k, v = x.split('='); lv = replace(lv, **{k: type(getattr(lv, k))(float(v))})
    return lv
def part(n):
    rng = random.Random(f'd{n}'); J = [Judge.load(Path(a)), Judge.load(Path(b))]; lv = level(spec); end = time.time() + float(secs); W = {}
    while time.time() < end:
        x, y = rng.sample(D, 2); seed = rng.getrandbits(40)
        for me in (0, 1):
            g = C.new_game((decks.deck(x), decks.deck(y)), seed); bots = [B.Bot(i, lv, random.Random(seed + i), J[i ^ me]) for i in (0, 1)]; k = 0
            while not g.over and g.turn < 100 and k < 2000: k += 1; mv = bots[g.seat].move(g); g.blind = False; g.do(mv)
            w = W.setdefault((x, y)[me], [0, 0]); w[0] += .5 if g.winner is None else g.winner == me; w[1] += 1
    return W
if __name__ == '__main__':
    with Pool(int(procs)) as p: R = p.map(part, range(int(procs)))
    W = {}
    for r in R:
        for d, (x, y) in r.items(): W.setdefault(d, [0, 0]); W[d][0] += x; W[d][1] += y
    n = sum(y for _, y in W.values()); q = sum(x for x, _ in W.values()) / n
    print(f"{Path(a).name} v {Path(b).name} at {spec}: {100*q:.1f}% of {n} (+-{196*(q*(1-q)/n)**.5:.1f});", '; '.join(f'{d} {100*x/y:.0f}' for d, (x, y) in sorted(W.items())), flush=True)
