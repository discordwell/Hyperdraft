"""gen3.py OUT SEED0 SECS PROCS A [B]   matches of two levels (hard:tries=16,...; think later) on the tree it runs in, kept move by move; every pairing in turn"""
import sys, os, json, time, random; sys.path.insert(0, os.getcwd())
from dataclasses import replace
from multiprocessing import Pool
from src.cards.hearth import decks
from src.engine import hearthstone_core as C
from src.ai.hearthstone import bot as B
from src.ai.hearthstone.judge import Judge, judge
from pathlib import Path
D = list(decks.CLASSES)
from src.ai.hearthstone import port as P
SEES, deal_again = [False], P.redeal
def redeal(g, me, rng):
    if SEES[0]: g.rng = rng.getrandbits(63); g.blind = False
    else: deal_again(g, me, rng)
P.redeal = redeal
def make(spec, seat, rng):
    name, _, rest = spec.partition(':'); lv = B.LEVELS[name]; J = judge(); sees = False
    for x in filter(None, rest.split(',')):
        k, v = x.split('=')
        if k == 'sees': sees = bool(int(v))
        elif k == 'judge': J = JJ.setdefault(v, None) or JJ.__setitem__(v, Judge.load(Path(v))) or JJ[v]
        else: lv = replace(lv, **{k: type(getattr(lv, k))(float(v))})
    return B.Bot(seat, lv, rng, J), sees
JJ = {}
def one(a):
    seed, da, db, A, Bb = a
    g = C.new_game((decks.deck(da), decks.deck(db)), seed); bots = [make(s, i, random.Random(seed * 2 + i)) for i, s in enumerate((A, Bb))]; moves = []; cpu = [0.0, 0.0]
    while not g.over and g.turn < 120 and len(moves) < 3000:
        i = g.seat; SEES[0] = bots[i][1]; t = time.process_time(); mv = bots[i][0].move(g); cpu[i] += time.process_time() - t; moves.append(tuple(mv)); g.blind = False; g.do(mv)
    return dict(seed=seed, da=da, db=db, A=A, B=Bb, w=g.winner, turn=g.turn, moves=moves, cpu=cpu)
def jobs(s0, A, Bb, same):
    P = [(a, a) for a in D] if same else [(a, b) for i, a in enumerate(D) for b in D[i + 1:]]; random.Random(s0).shuffle(P); n = 0
    while True:
        a, b = P[n % len(P)]
        if n // len(P) % 2 and A == Bb: a, b = b, a
        yield (s0 + n, a, b, A, Bb)
        if A != Bb: yield (s0 + n, a, b, Bb, A)
        n += 1
if __name__ == '__main__':
    out, s0, secs, procs, A = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]), int(sys.argv[4]), sys.argv[5]; Bb = sys.argv[6] if len(sys.argv) > 6 else A
    end = time.time() + secs; import threading; sem = threading.Semaphore(2 * procs)
    def feed():
        for j in jobs(s0, A, Bb, os.environ.get('SAME') == '1'):
            sem.acquire()
            if time.time() > end: return
            yield j
    won = {}; n = 0; cpu = [0, 0]; turns = 0
    with Pool(procs) as p, open(out, 'a') as fo:
        for r in p.imap_unordered(one, feed()):
            sem.release(); n += 1; fo.write(json.dumps(r) + '\n'); fo.flush()
            i = 0 if r['A'] == A else 1; k = (r['da'], r['db'])[i]; x = .5 if r['w'] is None else float(r['w'] == i); won.setdefault(k, []).append(x); cpu[0] += r['cpu'][i]; cpu[1] += r['cpu'][1 - i]; turns += r['turn'] / 2
            if n % 100 == 0: say(won, n, cpu, turns, A, Bb) if 'say' in globals() else None
    a = [x for v in won.values() for x in v]; q = sum(a) / len(a)
    print(f"{A} v {Bb}: {100*q:.1f}% of {len(a)} (+-{196*(max(.05,q*(1-q))/len(a))**.5:.1f}); a turn {1000*cpu[0]/turns:.0f} v {1000*cpu[1]/turns:.0f} ms;", '; '.join(f"{k} {100*sum(v)/len(v):.0f}/{len(v)}" for k, v in sorted(won.items())), flush=True)
