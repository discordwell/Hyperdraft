"""How good is the line a way of looking for lines leads to?  regret.py POSITIONS TRIES PROCS CONFIG...
CONFIG: lines=8,width=14,nodes=1600,alike=99,at_once=0,ahead=4. The first is the yardstick. Positions: a seat's choice at
the start of its turn and after each surprise, from matches of the master against Hard with mixed decks. Each config finds
its lines and weighs them with TRIES play-outs in all; the line it takes is then weighed anew in 300 fresh deals, the same
for every config: how much better does it win than the yardstick's?"""
import sys, os, time, random, math
sys.path.insert(0, os.getcwd())
from multiprocessing import Pool
from src.cards.hearth import decks
from src.engine.hearthstone_core import new_game, Move
from src.ai.hearthstone import bot as B
from src.ai.hearthstone.port import redeal
from src.ai.hearthstone.master import Master, Effort, turns, tried
from src.ai.hearthstone.judge import Judge
from pathlib import Path
C = sorted(decks.CLASSES)
J = Judge.load(Path(os.environ.get('JUDGE', 'src/ai/hearthstone/judge.json')))
CHECK = int(os.environ.get('CHECK', 300))

def cfg(text):
    kv = dict(lines=8, width=14, nodes=1600, alike=99, at_once=0, ahead=4)
    kv.update({k: int(v) for k, v in (p.split('=') for p in text.split(',') if p)}); return kv

def weigh(g, me, lines, tries, ahead, rng):
    tot, cnt, alive = [0.0] * len(lines), [0] * len(lines), list(range(len(lines)))
    rounds = max(1, (len(lines) - 1).bit_length())
    for r in range(rounds):
        for _ in range(max(1, tries // rounds // len(alive))):
            deal = rng.getrandbits(40)
            for i in alive: tot[i] += tried(g, me, lines[i], J, ahead, deal); cnt[i] += 1
        alive.sort(key=lambda i: -tot[i] / cnt[i])
        if r < rounds - 1: alive = alive[:(len(alive) + 1) // 2]
    return lines[alive[0]]

def one(job):
    seed, tries, cfgs = job
    rng = random.Random(seed); a, b = rng.sample(C, 2) if seed % 2 else [rng.choice(C)] * 2
    g = new_game((decks.deck(a), decks.deck(b)), seed)
    me = seed % 2; stop = rng.randint(1, 9) * 2
    bots = [Master(i, Effort(tries=60, lines=4), random.Random(seed + i), J) for i in (0, 1)]
    while not g.over and not (g.seat == me and g.phase == 'main' and g.ask is None and g.turn >= stop and len(g.legal()) > 3):
        g.do(bots[g.seat].move(g))
    if g.over: return None
    out = []
    for c in cfgs:
        r2 = random.Random(seed * 31); world = g.clone(); redeal(world, me, r2)
        t = time.process_time()
        lines = turns(world, me, J, c['lines'], c['width'], c['nodes'], alike=c['alike'], at_once=bool(c['at_once']))
        ts = time.process_time() - t
        best = weigh(g, me, lines, tries, c['ahead'], r2) if len(lines) > 1 else lines[0]
        t2 = time.process_time() - t
        out.append((best, len(lines), ts, t2))
    known = {}
    for best, *_ in out:
        if best not in known: known[best] = sum(tried(g, me, best, J, 4, seed * 1000 + k) for k in range(CHECK)) / CHECK
    return [(known[b], n, ts, t2) for b, n, ts, t2 in out]

if __name__ == '__main__':
    n, tries, k = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]); cfgs = [cfg(c) for c in sys.argv[4:]]
    got, t0 = [], time.time()
    with Pool(k) as p:
        for r in p.imap_unordered(one, [(40000 + s, tries, cfgs) for s in range(n)]):
            if r: got.append(r)
    print(len(got), 'positions', round(time.time() - t0), 's', flush=True)
    for i, c in enumerate(sys.argv[4:]):
        d = [100 * (r[i][0] - r[0][0]) for r in got]; m = sum(d) / len(d); sd = (sum((x - m) ** 2 for x in d) / len(d)) ** .5
        print(f'{c:50} wins {100*sum(r[i][0] for r in got)/len(got):.1f}  better by {m:+.2f} (+-{2*sd/len(d)**.5:.2f}); {sum(r[i][1] for r in got)/len(got):.1f} lines, search {1000*sum(r[i][2] for r in got)/len(got):.0f} ms, all {sum(r[i][3] for r in got)/len(got):.2f} s; much better {sum(x>5 for x in d)}, much worse {sum(x<-5 for x in d)}')
