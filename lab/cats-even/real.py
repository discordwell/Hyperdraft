"""real.py OUT.jsonl SECS SEED PROCS [A+B,C+D]: the game itself (src/engine/cat_house.py, Hard as the table has it, no clock, so always 10,000 looks), rows as catscloud.py writes them"""
import sys, json, time, itertools, random, multiprocessing as mp
import gc
if not hasattr(gc, 'get_threshold'): gc.get_threshold = lambda: (700, 10, 10); gc.set_threshold = lambda *a: None; gc.freeze = getattr(gc, 'freeze', lambda: None); gc.unfreeze = getattr(gc, 'unfreeze', lambda: None)
sys.path.insert(0, '~/wt/cats-balance')
from src.ai.cats import registry as R
from src.ai.cat_house.port import PORT, SEATS
from src.engine import cat_house as E
from src.cards.cats.house import DECKS
def one(j):
    seed, a, b = j; m = R.build_match(seed, a, b, R.BOTS['hard'](seed * 2, a), R.BOTS['hard'](seed * 2 + 1, b)); h = m.game
    first = h.leader; t = time.time()
    while (d := PORT.decision(h)) is not None:
        s = SEATS[E.to_move(h)]; PORT.apply(h, m.bots[s].decide(h, d, PORT))
    x = E.score(h, 0) - E.score(h, 1); return dict(seed=seed, a=a, b=b, first=first, w=0 if x > 0 else 1 if x < 0 else None, d=x, t=round(time.time() - t, 1), level='real')
if __name__ == '__main__':
    out, secs, seed, procs = sys.argv[1], float(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]); D = list(DECKS)
    P = [tuple(next(d for d in D if w.lower() in d.lower()) for w in p.split('+')) for p in sys.argv[5].split(',')] if len(sys.argv) > 5 else list(itertools.combinations(D, 2))
    P = [q for p in P for q in (p, p[::-1])]; end = time.time() + secs
    def jobs():
        for i in itertools.count():
            if time.time() > end: return
            yield (seed + i, *P[i % len(P)])
    n = 0
    with mp.get_context('fork').Pool(procs, maxtasksperchild=200) as p, open(out, 'a') as f:
        sem = mp.Semaphore(procs + 1)
        def fed():
            for j in jobs(): sem.acquire(); yield j
        for r in p.imap_unordered(one, fed()): sem.release(); f.write(json.dumps(r) + '\n'); f.flush(); n += 1
    print(n, 'matches')
