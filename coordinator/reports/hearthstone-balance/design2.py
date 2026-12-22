"""design2.py N K OUT [swaps=8] [max=S] [Class,..]: like design.py, with the quick player and the judge (compiled lab)."""
import sys, os, random, pickle, time
sys.path.insert(0, os.getcwd()); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from multiprocessing import Pool
from quick import *
from src.engine.hearthstone_core import Deck, CARDS
KV = dict(x.split('=', 1) for x in sys.argv if '=' in x)
POOL = {c: [k for k, d in CARDS.items() if d.cls in (c, 'Neutral') and not d.token and d.kind in ('minion', 'spell', 'weapon')] for c in C}
def vary(c, r, n):
    cards = list(decks.deck(c).cards)
    for _ in range(n):
        cards.pop(r.randrange(len(cards)))
        while True:
            k = r.choice(POOL[c])
            if cards.count(k) < 2: cards.append(k); break
    return tuple(sorted(cards))
def job(x):
    a, b, seed = x; r = random.Random(seed); n = int(KV.get('swaps', 8))
    da, db = vary(a, r, n), vary(b, r, n)
    g = new_game((Deck(a, da), Deck(b, db)), seed)
    while not g.over and g.turn < 100:
        if g.phase == 'mulligan':
            for id in B.toss(g, g.active): g.do(Move('toss', id))
            g.do(Move('done')); continue
        g = B.quick_turn(g, J)
        if not g.over: g.end_turn()
    return a, b, da, db, g.winner, g.first
if __name__ == '__main__':
    n, k, out = int(sys.argv[1]), int(sys.argv[2]), sys.argv[3]
    r = random.Random(int(KV.get('off', 1))); jobs = [(*r.sample(C, 2), 900000 + s) for s in range(n)]
    t = time.time(); R = []
    with Pool(k) as p:
        for x in p.imap_unordered(job, jobs, 20):
            R.append(x)
            if time.time() - t > float(KV.get('max', 500)): break
        pickle.dump((dict(decks.LISTS), R), open(out, 'wb')); print(len(R), 'matches', round(time.time() - t)); sys.stdout.flush(); p._worker_handler._state = 'TERMINATE'; time.sleep(.5); os.system(f'pkill -9 -P {os.getpid()}'); os._exit(0)
