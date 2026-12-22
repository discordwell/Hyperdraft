"""quick.py N K [judge=FILE]   every pairing, N deals from both seats, the quick player with the judge on both sides (some 10 ms a match)"""
import sys, os, time, random, collections, math
sys.path.insert(0, os.getcwd())
from multiprocessing import Pool
from pathlib import Path
from src.cards.hearth import decks
from src.engine.hearthstone_core import new_game, Move
from src.ai.hearthstone import bot as B
from src.ai.hearthstone.judge import Judge, judge
C = sorted(decks.CLASSES); f = next((x[6:] for x in sys.argv if x.startswith('judge=')), None); J = Judge.load(Path(f)) if f else judge()
def play(a, b, seed):
    g = new_game((decks.deck(a), decks.deck(b)), seed)
    while not g.over and g.turn < 100:
        if g.phase == 'mulligan':
            for id in B.toss(g, g.active): g.do(Move('toss', id))
            g.do(Move('done')); continue
        g = B.quick_turn(g, J)
        if not g.over: g.end_turn()
    return g
def job(x):
    a, b, seeds = x; out = []
    for s in seeds: g = play(a, b, s); out.append((g.winner, g.first, g.turn, g.cause))
    return a, b, out
if __name__ == '__main__':
    n, k = int(sys.argv[1]), int(sys.argv[2]); t0 = time.time()
    jobs = [(x, y, range(s, min(n, s + 20))) for i, a in enumerate(C) for b in C[i + 1:] for x, y in ((a, b), (b, a)) for s in range(0, n, 20)]
    W = collections.defaultdict(lambda: [0, 0]); first = turns = N = 0; cause = collections.Counter()
    with Pool(k) as p:
        for a, b, out in p.imap_unordered(job, jobs):
            for w, f, t, c in out:
                N += 1; first += w == f; turns += t; cause[c] += 1
                for i, (x, y) in enumerate(((a, b), (b, a))):
                    W[x, y][1] += 1; W[x, y][0] += w == i; W[x][1] += 1; W[x][0] += w == i
        order = sorted(C, key=lambda c: -W[c][0] / W[c][1])
        print(f'{N} quick matches in {time.time()-t0:.0f}s; turns {turns/N:.1f}; first wins {100*first/N:.0f}%; {dict(cause)}')
        print('           all  ' + ' '.join(c[:5].rjust(5) for c in order))
        for x in order: print(f'{x:9} {100*W[x][0]/W[x][1]:4.0f}  ' + ' '.join('   . ' if x == y else f'{100*W[x,y][0]/W[x,y][1]:5.0f}' for y in order))
