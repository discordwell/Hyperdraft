"""Fixtures that changed nothing: every move of a bot match is made again without each fixture; if the rest of the floor is the same, it did nothing."""
import sys, random, time, collections
from concurrent.futures import ProcessPoolExecutor
from dataclasses import replace
import os; sys.path.insert(0, '/tmp/finmend/snap/' + os.environ['SNAP'])
from src.engine import finance_core as C
from src.ai.finance.mind import LEVELS, Mind
from src.cards.finance.floor import DECKS, deck
TRIES = int(sys.argv[2]) if len(sys.argv) > 2 else 40
LEVEL = replace(LEVELS['hard'], tries=16, nodes=160, worlds=1, ahead=3, lines=6)
def bare(f, pid):
    g = f.copy()
    for s in g.seats: s.fixtures = [p for p in s.fixtures if p.id != pid]
    return g
def key(g):
    g.seats[1 - g.active].cash = 0
    return g.key()
def one(job):
    seed, a, b = job
    f = C.new_floor(seed, (deck(a), deck(b)))
    minds = [Mind(i, LEVEL, random.Random(seed * 2 + i)) for i in (0, 1)]
    seen = {}
    while f.winner is None and f.turn < 80:
        me = C.to_move(f)
        move = minds[me].move(f)
        here = [(p, sum(q.card is p.card for q in s.fixtures[:s.fixtures.index(p)])) for s in f.seats for p in s.fixtures]
        without = {p.id: bare(f, p.id) for p, _ in here}
        for p, nth in here:
            seen.setdefault(p.id, [p.card.name, nth, f.turn, f.turn, 0, len(f.seats[p.seat].hand), (seed, a, b)])[3] = f.turn
        assert C.apply(f, move) is None
        for pid, g in without.items():
            try: g = g if C.apply(g, move) is None else None
            except Exception: g = None
            if g is None or key(g) != key(bare(f, pid)): seen[pid][4] += 1
    return list(seen.values()), f.turn, f.winner
if __name__ == '__main__':
    secs = float(sys.argv[1]); t0 = time.time(); names = list(DECKS)
    jobs = [(s, names[s % 6], names[(s + 1 + s // 6 % 5) % 6]) for s in range(int(sys.argv[3]) if len(sys.argv) > 3 else 300)]
    rows, n = [], 0
    with ProcessPoolExecutor(6) as ex:
        for got, turns, w in ex.map(one, jobs):
            rows += got; n += 1
            if time.time() - t0 > secs: break
        ex.shutdown(wait=False, cancel_futures=True)
    print(n, 'matches', round(time.time() - t0), 's')
    by = collections.defaultdict(list)
    for name, nth, came, last, did, _, job in rows: by[name, nth].append((last - came, did, job))
    for (name, nth), got in sorted(by.items()):
        idle = [(t, j) for t, d, j in got if not d]
        print(f"{name:20} copy {nth+1}: played {len(got):4}, changed nothing {len(idle):3} ({len(idle)/len(got):.0%}); of those there 4 turns or more: {sum(t>=4 for t,_ in idle)}; e.g. {[j for t,j in idle if t>=4][:2]}")
