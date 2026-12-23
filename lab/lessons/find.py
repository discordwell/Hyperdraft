"""find.py <game> <from> <to> [must-regex] [expression over m, the match at the end]   Each deal, both levels: does the lesson hold, does the told match say `must`, and what is the expression?"""
import sys, os, re; sys.path.insert(0, os.getcwd())
from concurrent.futures import ProcessPoolExecutor
from tests.table import lesson_play as L
g, a, b = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); must = sys.argv[4] if len(sys.argv) > 4 else ''; ex = sys.argv[5] if len(sys.argv) > 5 else '1'
sit = L.sit; last = {}
def seat(*k, **w): last['m'] = sit(*k, **w); return last['m']
L.sit = seat
def one(seed):
    out = []
    for lv in ('regular', 'hard'):
        told = []; x = None
        try:
            r = L.play(g, lv, seed, told.append)
            if r is None: x = eval(ex, {'m': last['m'], 'told': told})
        except Exception as e: r = f'{type(e).__name__}: {e}'
        t = '\n'.join(told); out.append((r, bool(re.search(must, t)), sum(' you: ' in x for x in told), x))
        if r is not None or not out[-1][1] or not x: break
    return seed, out
if __name__ == '__main__':
    n = 0; why = {}
    with ProcessPoolExecutor(5) as pool:
        for seed, out in pool.map(one, range(a, b)):
            good = len(out) == 2 and all(r is None and m and x for r, m, _, x in out); n += good
            for r, *_ in out: why[(r or 'held')[:70]] = why.get((r or 'held')[:70], 0) + 1
            if good: print(seed, [(c, x) for _, _, c, x in out], flush=True)
    print(n, 'of', b - a); [print(c, w) for w, c in sorted(why.items(), key=lambda x: -x[1])]
