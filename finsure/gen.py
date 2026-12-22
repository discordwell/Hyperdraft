"""gen.py SNAP OUT SEED0 SECS PROCS [levelA [levelB]]   matches at the table's clock (each process's own time, so a full machine does not matter), kept move by move"""
import sys, os, json, time, random
sys.path.insert(0, f'/tmp/finsure/snap/{sys.argv[1]}')
from dataclasses import replace
import multiprocessing as mp
from src.table import patience
class T: monotonic = staticmethod(time.process_time)
patience.time = T
from src.engine import finance_core as C
from src.cards.finance import floor as F
from src.ai.finance import bot as B, mind as M
from src.ai.finance.port import PORT, SEATS, move_of
D = list(F.DECKS)
CLOCK = int(os.environ.get('CLOCK', '1'))

def fz(m): return tuple(fz(x) for x in m) if isinstance(m, list) else m

def level(spec):
    name, _, rest = spec.partition(':'); lv = M.LEVELS[name]
    for x in filter(None, rest.split(',')):
        k, v = x.split('='); lv = replace(lv, **{k: type(getattr(lv, k))(float(v))})
    return name, lv

def one(a):
    seed, da, db, A, Bb, clocked = a
    f = C.new_floor(seed, (F.deck(da), F.deck(db)))
    bots = []
    for i, spec in enumerate((A, Bb)):
        name, lv = level(spec); b = B.Bot(SEATS[i], name, random.Random(seed * 2 + i)); b.mind.level = lv
        if clocked: b.clock = patience.Patience(name)
        bots.append(b)
    moves, times, last = [], [], None
    while f.winner is None and f.turn < 120 and len(moves) < 3000:
        i = C.to_move(f)
        if i != last or clocked == 2:
            if clocked: bots[i].clock.begin()
            last = i
        t = time.process_time(); act = bots[i].decide(f, PORT.decision(f), PORT); t = time.process_time() - t
        mv = move_of(act.id); moves.append(mv); times.append(round(t * 1000, 1))
        why = C.apply(f, mv); assert why is None, (mv, why)
    return dict(seed=seed, da=da, db=db, A=A, B=Bb, w=f.winner, first=f.first, turn=f.turn, moves=moves, times=times)

def jobs(s0, A, Bb):
    P = [(a, b) for a in D for b in D]; random.Random(5).shuffle(P); g = 0
    while True:
        a, b = P[g % len(P)]
        if A == Bb: yield (s0 + g, a, b, A, Bb, 1)
        else:
            yield (s0 + g, a, b, A, Bb, CLOCK); yield (s0 + g, a, b, Bb, A, CLOCK)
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
    with mp.Pool(procs, maxtasksperchild=6) as p, open(out, 'a') as fo:
        for r in p.imap_unordered(one, feed()):
            sem.release(); n += 1; fo.write(json.dumps(r) + '\n'); fo.flush()
            print(n, r['da'], r['db'], r['w'], r['turn'], f"{sum(r['times'])/1000:.0f}s max {max(r['times'])}", flush=True)
