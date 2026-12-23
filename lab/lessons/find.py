"""find.py <game> <from> <to> [must-regex]   Each deal, both levels: does the lesson hold, and does the told match say `must`?"""
import sys, os, re; sys.path.insert(0, os.getcwd())
from concurrent.futures import ProcessPoolExecutor
from tests.table import lesson_play as L
g, a, b = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); must = sys.argv[4] if len(sys.argv) > 4 else ''
def one(seed):
    out = []
    for lv in ('regular', 'hard'):
        told = []
        try: r = L.play(g, lv, seed, told.append)
        except Exception as e: r = f'{type(e).__name__}: {e}'
        t = '\n'.join(told); out.append((r, bool(re.search(must, t)), sum(' you: ' in x for x in told)))
    return seed, out
if __name__ == '__main__':
    n = 0; why = {}
    with ProcessPoolExecutor(4) as pool:
        for seed, out in pool.map(one, range(a, b)):
            good = all(r is None and m for r, m, _ in out); n += good
            for r, _, _ in out: why[(r or 'held')[:70]] = why.get((r or 'held')[:70], 0) + 1
            if good: print(seed, out, flush=True)
    print(n, 'of', b - a); [print(c, w) for w, c in sorted(why.items(), key=lambda x: -x[1])]
