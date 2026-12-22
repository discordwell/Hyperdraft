"""gen.py OUT FROM TO LEVEL TASTE PROCS: pods draft with strayed tastes and play each other; one compact line a match:
[won, turns, [cards seen by seat 0 in the deck's order], [by seat 1], [23 of 0], [23 of 1], lands0, lands1, pod]"""
import sys, os, json, random, time
sys.path.insert(0, '.'); sys.path.insert(0, 'scripts/cube')
from itertools import combinations
from multiprocessing import Pool
import play as P
from src.cards.cube import CUBE
from src.ai.draft.drafter import whole
IX = {n: i for i, n in enumerate(sorted(CUBE))}
def one(job):
    pod, level, taste = job; out = []
    decks = P.drafted(pod, P.R.SIZE, P.R.TAKE, taste)
    for i, j in combinations(range(4), 2):
        a, b = (j, i) if (pod + i + j) % 2 else (i, j)
        m = P.match((whole(*decks[a][:2]), whole(*decks[b][:2])), pod * 100 + i * 10 + j, (level, level))
        if m['won'] not in (0, 1) or not m['order']: continue
        k = m['turns'] // 2; seen = [[IX[n] for n in o[:len(o) - 20 + k] if n in IX] for o in m['order']]
        out.append([m['won'], m['turns'], *seen, [IX[n] for n in decks[a][0]], [IX[n] for n in decks[b][0]], sum(decks[a][1].values()), sum(decks[b][1].values()), pod])
    return out
if __name__ == '__main__':
    out, a, b, level, taste, procs = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], float(sys.argv[5]), int(sys.argv[6])
    json.dump(sorted(CUBE), open('/tmp/strong/cube.json', 'w')); t = time.time(); n = 0
    with Pool(procs) as pool, open(out, 'a') as f:
        for lines in pool.imap_unordered(one, ((p, level, taste) for p in range(a, b)), 4):
            for l in lines: f.write(json.dumps(l, separators=(',', ':')) + '\n'); n += 1
            if n % 3000 < 6: f.flush(); print(n, round(time.time() - t), flush=True)
