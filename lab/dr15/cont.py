"""cont.py <match> <index> <n> <procs> <out>: the attacks possible there, each played on by Hard against Hard, in the same n deals of what the attacker cannot see"""
import sys, json, os, random, itertools, time, multiprocessing as mp
sys.path.insert(0, os.environ.get('TREE', os.getcwd()))
from src.table.store import _setup
from src.table.match import Match
from src.engine import draft_core as D
from src.ai.draft.player import Player
def start(match, k):
    d = json.load(open(f'~/lab/dr15/kept/{match}.json')); S = _setup(d)
    return Match.replay('x', S, d['log'][:k]).game.g
def job(j):
    match, k, first, n = j
    g = start(match, k); seat = g.ask.seat
    w = D.clone(g); w.log = None; w.quiet = seat
    D.redeal(w, seat, random.Random(n)); w.quiet = None
    ps = [Player(s, 'hard', random.Random(n * 7 + s), time.process_time) for s in (0, 1)]
    for m in first:
        m = tuple(m) if not isinstance(m, tuple) else m
        D.apply(w, m)
    for _ in range(3000):
        if w.over is not None or w.ask is None or w.turn > 100: break
        D.apply(w, ps[w.ask.seat].move(w))
    return json.dumps([str(first), n, w.over == seat, w.turn])
if __name__ == '__main__':
    match, k, n, procs, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
    ways = eval(sys.argv[6])
    import collections
    c = collections.defaultdict(list)
    with mp.Pool(procs) as p, open(out, 'w') as f:
        for r in p.imap_unordered(job, [(match, k, w, i) for i in range(n) for w in ways]):
            f.write(r + '\n'); f.flush(); r = json.loads(r); c[r[0]].append(r[2])
    for w, r in c.items(): print(w, len(r), sum(r), round(sum(r) / len(r), 3))
