"""Hard (60 tries) v Hard, deck by deck: how often the row deck beats the column deck, both seats.  cross.py MATCHES_PER_PAIR PROCS"""
import sys, os, random, collections; sys.path.insert(0, os.getcwd())
from multiprocessing import Pool
from src.ai.yugioh import bot as B
from src.ai.yugioh.port import new_game
from src.cards.yugioh.core_decks import DECKS
from src.engine import yugioh_core as Y
NAMES = sorted(DECKS); M = B.Mind(tries=60)
def match(x):
    a, b, seed = x; rng = random.Random(seed); g = new_game(DECKS[a], DECKS[b], seed); d = g.duel; d.log = None
    while d.over is None and d.turn < 160:
        mv = Y.moves(d); Y.take(d, mv[0] if len(mv) == 1 else B.think(d, d.ask.seat, rng, M))
    return a, b, (None if d.over is None or d.over[0] is None else d.over[0] == 0)
if __name__ == '__main__':
    n, k = int(sys.argv[1]), int(sys.argv[2]); w = collections.Counter(); c = collections.Counter()
    jobs = [(a, b, 90000 + i * 25 + j) for i in range(n) for j, (a, b) in enumerate((a, b) for a in NAMES for b in NAMES if a != b)]
    with Pool(k) as p:
        for i, (a, b, r) in enumerate(p.imap_unordered(match, jobs)):
            if r is None: continue
            c[a, b] += 1; c[b, a] += 1; w[(a, b) if r else (b, a)] += 1
            if i % 200 == 199: print(i + 1, flush=True)
    print('row beats column, %   ' + ' '.join(f'{b:>8s}' for b in NAMES) + '      all')
    for a in NAMES:
        print(f'{a:20s}  ' + ' '.join('       -' if a == b else f'{100*w[a,b]/max(1,c[a,b]):8.0f}' for b in NAMES) + f'  {100*sum(w[a,b] for b in NAMES)/sum(c[a,b] for b in NAMES):6.0f}', flush=True)
