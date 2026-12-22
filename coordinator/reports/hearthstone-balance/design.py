"""design.py LEVEL N K OUT [swaps=8] [max=S] [Class,..]: N matches between decks in which some cards were swapped at random for others
the class may hold. design_fit.py then says what a copy of each card is worth to its class."""
import sys, os, random, pickle, time
sys.path.insert(0, os.getcwd()); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from multiprocessing import Pool
from lab import *
from src.engine.hearthstone_core import Deck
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
    a, b, seed, lv = x; r = random.Random(seed); n = int(KV.get('swaps', 8))
    da, db = vary(a, r, n), vary(b, r, n)
    g = new_game((Deck(a, da), Deck(b, db)), seed)
    bots = [bot(lv, i, random.Random(seed * 7 + i)) for i in (0, 1)]
    while not g.over and g.turn < 120: g.do(bots[g.seat].move(g))
    return a, b, da, db, g.winner, g.first
if __name__ == '__main__':
    lv, n, k, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
    only = next((x.split(',') for x in sys.argv[5:] if x[0].isupper()), None)
    r = random.Random(int(KV.get('off', 1))); jobs = []
    for s in range(n):
        a, b = r.sample(C, 2)
        if only and a not in only and b not in only: a = r.choice(only); b = r.choice([c for c in C if c != a])
        jobs.append((a, b, 900000 + s + 100000 * int(KV.get('off', 1)), lv))
    t = time.time(); R = []
    with Pool(k) as p:
        for x in p.imap_unordered(job, jobs, 4):
            R.append(x)
            if time.time() - t > float(KV.get('max', 500)): break
        pickle.dump((dict(decks.LISTS), R), open(out, 'wb')); print(len(R), 'matches', round(time.time() - t)); sys.stdout.flush(); os.system(f'pkill -9 -P {os.getpid()}')
