"""ms of one try by the number of robots, QUICKEST and QUICKER two turns on.   cost2.py gen1.jsonl"""
import sys, os, json, time, random, collections; sys.path.insert(0, os.getcwd()); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from src.engine import clankers_core as C
from src.ai.clankers import bot as B
from src.ai.clankers.port import deal_hidden
import pos
rng = random.Random(1); by = collections.defaultdict(list)
for l in open(sys.argv[1]):
    r = json.loads(l)
    for t in r['turns']:
        n = sum(len(q['floor']) for q in t['start']['seats'])
        if n < 8 or len(by[n // 3]) >= 12: continue
        s = pos.up(t['start']); me = t['seat']; w = C.clone(s); w.log = None; deal_hidden(w, me, rng)
        a = time.process_time(); ls = B.Bot(C.SEATS[me], B.HARD, random.Random(1)).lines(w, 6); got = [time.process_time() - a]
        for lv in (B.QUICKEST, B.QUICKER):
            b = time.process_time()
            for x in ls: B.tried(s, me, x, 7, s.turn + 2, lv)
            got.append((time.process_time() - b) / len(ls))
        by[n // 3].append(got)
for k in sorted(by): v = by[k]; print(f'{3*k}-{3*k+2} robots, {len(v)}:', ' '.join(f'{n} {1000*sum(x[i] for x in v)/len(v):.0f} (most {1000*max(x[i] for x in v):.0f})' for i, n in enumerate(('lines', 'q2', 'k2'))))
