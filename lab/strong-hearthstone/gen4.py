"""gen4.py OUTDIR SEED SECS PROCS LEVEL [JUDGE]   many matches of a cheap level with itself, now and then a turn at random among its best plans; only the positions are kept (feat.py's form)"""
import sys, os, json, time, random; sys.path.insert(0, os.getcwd())
from array import array
from dataclasses import replace
from multiprocessing import Pool
from src.cards.hearth import decks
from src.engine import hearthstone_core as C
from src.ai.hearthstone import bot as B
from src.ai.hearthstone.judge import Judge, judge, features, names
from pathlib import Path
D = list(decks.CLASSES); index = {n: i for i, n in enumerate(names())}
def level(spec):
    name, _, rest = spec.partition(':'); lv = B.LEVELS[name]
    for x in filter(None, rest.split(',')): k, v = x.split('='); lv = replace(lv, **{k: type(getattr(lv, k))(float(v))})
    return lv
def part(job):
    n, out, seed, secs, spec, jf = job; rng = random.Random(f'{seed}:{n}'); J = Judge.load(Path(jf)) if jf else judge(); lv = level(spec); end = time.time() + secs
    at, much, rows, won, m = array('i'), array('f'), array('i', [0]), array('f'), 0; wins = {}
    while time.time() < end:
        a, b = rng.sample(D, 2); g = C.new_game((decks.deck(a), decks.deck(b)), rng.getrandbits(40)); bots = [B.Bot(i, lv, random.Random(rng.getrandbits(40)), J) for i in (0, 1)]; who = []; eps = rng.choice((0, .04, .1)); k = 0
        while not g.over and g.turn < 100 and k < 2000:
            k += 1; i = g.seat; mv = bots[i].move(g)
            if g.phase == 'main' and eps and rng.random() < eps and g.ask is None: mv = rng.choice(B.moves(g)); bots[i].queue = []
            if mv.kind == 'end' and g.phase == 'main':
                for name, x in features(g, i).items(): at.append(index[name]); much.append(x)
                rows.append(len(at)); who.append(i)
            g.blind = False; g.do(mv)
        won.extend(.5 if g.winner is None else float(g.winner == i) for i in who); m += 1
        if g.winner is not None: wins.setdefault((a, b)[g.winner], [0, 0])[0] += 1
        for d in (a, b): wins.setdefault(d, [0, 0])[1] += 1
    for name, x in (('at', at), ('much', much), ('rows', rows), ('won', won)):
        with open(f'{out}/{seed}-{n}.{name}', 'wb') as fo: x.tofile(fo)
    return m, len(won), wins
if __name__ == '__main__':
    out, seed, secs, procs, spec = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]), int(sys.argv[4]), sys.argv[5]; os.makedirs(out, exist_ok=True)
    with Pool(procs) as p: R = p.map(part, [(n, out, seed, secs, spec, sys.argv[6] if len(sys.argv) > 6 else '') for n in range(procs)])
    W = {}
    for _, _, w in R:
        for d, (x, y) in w.items(): W.setdefault(d, [0, 0]); W[d][0] += x; W[d][1] += y
    print(sum(r[0] for r in R), 'matches', sum(r[1] for r in R), 'positions;', '; '.join(f'{d} {100*x/y:.0f}' for d, (x, y) in sorted(W.items())))
