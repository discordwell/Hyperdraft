"""guide.py SNAP N PROCS: Bulwark against Mirth, Bulwark's first hand chosen as a guest is advised, with the old and the new numbers, same deals"""
import sys, os, json, random
from dataclasses import replace
from multiprocessing import Pool
sys.path.insert(0, os.path.expanduser('~/lab/clankers-even/cc/') + sys.argv[1])
from src.engine import clankers_core as C
from src.ai.clankers import bot as B, judge as J
C.catalog(); new = json.loads(J.FILE.read_text())
A = {'old': J.Judge({**new, 'keep.Workshop Sprinkler against mirth': 19.7, 'keep.Repair Subroutine against mirth': -2.8}), 'new': J.Judge(new)}
ADVISED = replace(B.QUICKER, foe=True)
def one(job):
    seed, which = job; me = seed % 2; decks = ('mirth', 'bulwark') if me else ('bulwark', 'mirth')
    s = C.new_game(seed, *decks); s.log = None; k = 0
    bots = [B.Bot(C.SEATS[i], ADVISED if i == me else B.QUICKER, random.Random(seed * 2 + 1 + i), A[which]) for i in (0, 1)]; back = []
    while (w := C.to_move(s)) is not None and k < 4000:
        m = bots[w[0]].move(s); k += 1
        if w[1] == 'mulligan' and w[0] == me and m[0] != 'keep': back.append(s.names[m[1]].name)
        C.do(s, m)
    return seed, which, .5 if s.winner is None else float(s.winner == me), sorted(back)
if __name__ == '__main__':
    n = int(sys.argv[2])
    with Pool(int(sys.argv[3])) as p: R = p.map(one, [(51001 + j, w) for j in range(n) for w in A], chunksize=4)
    by = {(s, w): (won, back) for s, w, won, back in R}; seeds = sorted({r[0] for r in R})
    other = [s for s in seeds if by[s, 'old'][1] != by[s, 'new'][1]]
    d = [by[s, 'new'][0] - by[s, 'old'][0] for s in seeds]; m = sum(d) / n; se = (sum((x - m) ** 2 for x in d) / n / n) ** .5
    print(n, 'deals; Bulwark wins old', round(100 * sum(by[s, 'old'][0] for s in seeds) / n, 1), 'new', round(100 * sum(by[s, 'new'][0] for s in seeds) / n, 1), f'difference {100*m:+.1f} +-{100*se:.1f};', 'another hand in', len(other), 'of them old', sum(by[s, 'old'][0] for s in other), 'new', sum(by[s, 'new'][0] for s in other))
