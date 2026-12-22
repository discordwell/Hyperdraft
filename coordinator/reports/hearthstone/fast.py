"""fast.py vs LA LB N WORKERS | fast.py pairs LEVEL N WORKERS   N deals, each played from both seats. Prints as it goes."""
import sys, time, random, os
sys.path.insert(0, os.path.expanduser('~/wt/hearthstone'))
from multiprocessing import Pool
from src.cards.hearth import decks
from src.engine.hearthstone_core import new_game, Move
from src.ai.hearthstone import bot as B
C = sorted(decks.CLASSES)
def match(a, b, seed, la, lb):
    g = new_game((decks.deck(a), decks.deck(b)), seed)
    bots = [None if l == 'quick' else B.Bot(i, l, random.Random(seed * 7 + i)) for i, l in enumerate((la, lb))]
    while not g.over and g.turn < 120:
        i = g.seat
        if bots[i] is not None: g.do(bots[i].move(g))
        elif g.phase == 'mulligan':
            for id in B.toss(g, i): g.do(Move('toss', id))
            g.do(Move('done'))
        else: g = B.quick(g, g.turn + 1)
    return g.winner, g.turn, g.cause
def job(x):
    a, b, seed, la, lb = x
    w = match(a, b, seed, la, lb)
    return x, w
if __name__ == '__main__':
    how, rest = sys.argv[1], sys.argv[2:]
    rng = random.Random(5)
    if how == 'vs':
        la, lb, n, k = rest[0], rest[1], int(rest[2]), int(rest[3])
        jobs = []
        for s in range(n):
            a, b = rng.sample(C, 2)
            jobs += [(a, b, s, la, lb), (a, b, s, lb, la)]
        won = done = turns = 0
        with Pool(k) as p:
            for (a, b, s, x, y), (w, t, c) in p.imap_unordered(job, jobs, 4):
                done += 1; turns += t; won += w is not None and (x, y)[w] == la
                if done % 40 == 0 or done == len(jobs): print(la, 'v', lb, won, 'of', done, f'{100*won/done:.0f}%', 'turns', round(turns/done, 1), flush=True)
    else:
        lv, n, k = rest[0], int(rest[1]), int(rest[2])
        jobs = []
        for s in range(n):
            for i, a in enumerate(C):
                for b in C[i + 1:]: jobs += [(a, b, s * 1000 + i, lv, lv), (b, a, s * 1000 + i, lv, lv)]
        W = {(a, b): [0, 0] for a in C for b in C}
        first = turns = done = 0
        with Pool(k) as p:
            for (a, b, s, _, _), (w, t, c) in p.imap_unordered(job, jobs, 8):
                done += 1; turns += t; first += w == 0
                if w is not None: W[(a, b)[w], (b, a)[w]][0] += 1
                W[a, b][1] += 1; W[b, a][1] += 1
                if done % 360 == 0 or done == len(jobs):
                    print(done, 'matches, turns', round(turns/done, 1), 'first wins', round(100*first/done))
                    print('          ' + ' '.join(c[:4] for c in C) + '  all')
                    for x in C: print(f'{x:9}', ' '.join('  . ' if x == y else f'{100*W[x,y][0]/max(1,W[x,y][1]):4.0f}' for y in C), f"{100*sum(W[x,y][0] for y in C)/max(1,sum(W[x,y][1] for y in C if y!=x)):4.0f}", flush=True)
