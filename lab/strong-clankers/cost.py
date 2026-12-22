"""CPU of the search for lines and of one try, by turn, over recorded positions.   cost.py gen1.jsonl N"""
import sys, os, json, time, random, collections; sys.path.insert(0, os.getcwd()); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from src.engine import clankers_core as C
from src.ai.clankers import bot as B
from src.ai.clankers.port import deal_hidden
import pos
import inspect
rng = random.Random(1); by = collections.defaultdict(list)
rows = [json.loads(l) for l in open(sys.argv[1])]; rng.shuffle(rows)
for r in rows[:int(sys.argv[2])]:
    for t in r['turns']:
        if rng.random() > .25: continue
        s = pos.up(t['start']) if isinstance(t['start'], dict) and 'names' in t['start'] else None
        if s is None: print('?', t['start'].keys()); sys.exit()
        me = t['seat']; w = C.clone(s); w.log = None; deal_hidden(w, me, rng)
        a = time.process_time(); ls = B.Bot(C.SEATS[me], B.HARD, random.Random(1)).lines(w, 6); a = time.process_time() - a
        got = [a]
        for lv, ahead in ((B.QUICKEST, 4), (B.QUICKER, 2), (B.QUICKER, 4)):
            b = time.process_time(); n = 0
            for l in ls:
                B.tried(s, me, l, rng.randrange(1 << 30), s.turn + ahead, lv); n += 1
            got.append((time.process_time() - b) / n)
        by[min(t['turn'], 13)].append((got, r['decks'][me], len(s.seats[0].floor) + len(s.seats[1].floor)))
for k in sorted(by):
    v = by[k]; f = lambda i: sorted(x[0][i] for x in v)
    print(k, len(v), 'robots %.1f' % (sum(x[2] for x in v) / len(v)), ' '.join(f"{n} {1000*sum(f(i))/len(v):.0f}/{1000*f(i)[-1]:.0f}" for i, n in enumerate(('lines', 'q4', 'k2', 'k4'))), 'ms mean/most')
