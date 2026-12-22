"""gen.py SNAP OUT SEED0 SECS PROCS [levelA [levelB]]   matches at the table's clock (each process's own time), kept move by move"""
import sys, os, json, time, random
sys.path.insert(0, os.path.expanduser(f'~/lab/hs-sure-snap/{sys.argv[1]}'))
from dataclasses import replace
import multiprocessing as mp
from src.table import patience
class T: monotonic = staticmethod(time.process_time)
patience.time = T
from src.cards.hearth import decks
from src.engine import hearthstone_core as C
from src.ai.hearthstone import bot as B
D = list(decks.CLASSES)
CLOCK = int(os.environ.get('CLOCK', '1'))

def level(spec):
    name, _, rest = spec.partition(':'); lv = B.LEVELS[name]
    for x in filter(None, rest.split(',')):
        k, v = x.split('='); lv = replace(lv, **{k: type(getattr(lv, k))(float(v))})
    return name, lv

def one(a):
    seed, da, db, A, Bb, clocked = a
    g = C.new_game((decks.deck(da), decks.deck(db)), seed)
    bots = []
    for i, spec in enumerate((A, Bb)):
        name, lv = level(spec); b = B.Bot(i, lv, random.Random(seed * 2 + i))
        if clocked: b.clock = patience.Patience(name)
        bots.append(b)
    moves, times, last = [], [], None
    while not g.over and g.turn < 120 and len(moves) < 3000:
        i = g.seat
        if i != last:
            if clocked: bots[i].clock.begin()
            last = i
        t = time.process_time(); mv = bots[i].move(g); t = time.process_time() - t
        moves.append(tuple(mv)); times.append(round(t * 1000, 1))
        g.blind = False
        g.do(mv)
    return dict(seed=seed, da=da, db=db, A=A, B=Bb, w=g.winner, first=g.first, turn=g.turn, moves=moves, times=times)

def jobs(s0, A, Bb):
    P = [(a, b) for i, a in enumerate(D) for b in D[i + 1:]]; random.Random(5).shuffle(P); g = 0
    while True:
        a, b = P[g % len(P)]
        yield (s0 + g, a, b, A, Bb, CLOCK)
        if A != Bb: yield (s0 + g, a, b, Bb, A, CLOCK)
        g += 1

if __name__ == '__main__':
    out, s0, secs, procs = sys.argv[2], int(sys.argv[3]), float(sys.argv[4]), int(sys.argv[5])
    A = sys.argv[6] if len(sys.argv) > 6 else 'hard'; Bb = sys.argv[7] if len(sys.argv) > 7 else A
    end = time.time() + secs
    import threading
    sem = threading.Semaphore(procs + 1)
    def feed():
        for j in jobs(s0, A, Bb):
            sem.acquire()
            if time.time() > end: return
            yield j
    n = 0
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with mp.Pool(procs, maxtasksperchild=6) as p, open(out, 'a') as fo:
        for r in p.imap_unordered(one, feed()):
            sem.release(); n += 1; fo.write(json.dumps(r) + '\n'); fo.flush()
            print(n, r['da'], r['db'], r['w'], r['turn'], f"{sum(r['times'])/1000:.0f}s max {max(r['times'])}", flush=True)
