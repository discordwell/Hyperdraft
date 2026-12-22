"""design3.py K OUT.json [max=S] [off=N] [swaps=8] [mod=mods] [lot=mods] [pairs=A-B,..]   Regular against Regular; every deck has 8 cards swapped by lot, every change of
mods.py is in by lot; round after round over all pairings. design3_fit.py says what each card is worth in each pairing."""
import sys, os, random, json, time
sys.path.insert(0, os.getcwd()); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from multiprocessing import Pool
from src.cards.hearth import decks
from src.engine.hearthstone_core import new_game, Deck, CARDS
from src.ai.hearthstone import bot as B
import mods as M
KV = dict(x.split('=', 1) for x in sys.argv if '=' in x); C = sorted(decks.CLASSES); LOT = [m for m in KV.get('lot', '').split(',') if m]; ON = [m for m in KV.get('mod', '').split(',') if m]
POOL = {c: sorted(k for k, d in CARDS.items() if d.cls in (c, 'Neutral') and not d.token and d.kind in ('minion', 'spell', 'weapon')) for c in C}
def vary(c, r, n):
    cards = list(decks.deck(c).cards)
    for _ in range(n):
        cards.pop(r.randrange(len(cards)))
        while True:
            k = r.choice(POOL[c])
            if cards.count(k) < 2: cards.append(k); break
    return sorted(cards)
def job(x):
    a, b, seed = x; r = random.Random(seed * 31 + 7); n = int(KV.get('swaps', 8)); M.reset(); on = [m for m in LOT if r.random() < .5]
    for m in ON + on: M.MODS[m][1]()
    da, db = vary(a, r, n), vary(b, r, n)
    g = new_game((Deck(a, tuple(da)), Deck(b, tuple(db))), seed); bots = [B.Bot(i, KV.get('level', 'regular'), random.Random(seed * 7 + i)) for i in (0, 1)]
    while not g.over and g.turn < 100: g.do(bots[g.seat].move(g))
    return a, b, da, db, g.winner, g.first, on
if __name__ == '__main__':
    k, out = int(sys.argv[1]), sys.argv[2]; off = int(KV.get('off', 0)); t = time.time(); R = []
    P = [(a, b) for i, a in enumerate(C) for b in C[i + 1:]]
    if 'pairs' in KV: P = [tuple(x.split('-')) for x in KV['pairs'].split(',')]
    def jobs():
        for s in range(100000):
            for i, (a, b) in enumerate(P): yield (a, b, (s + off) * 1000 + i) if s % 2 else (b, a, (s + off) * 1000 + i)
    with Pool(k) as p:
        for x in p.imap_unordered(job, jobs(), 20) if 0 else p.imap_unordered(job, [j for j, _ in zip(jobs(), range(int(KV.get('n', 150000))))], 20):
            R.append(x)
            if time.time() - t > float(KV.get('max', 500)): break
        json.dump([dict(decks.LISTS), R], open(out, 'w')); print(len(R), 'matches', round(time.time() - t)); sys.stdout.flush(); p._worker_handler._state = 'TERMINATE'; time.sleep(.5); os.system(f'pkill -9 -P {os.getpid()}'); os._exit(0)
