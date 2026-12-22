"""What a line that surely wins this turn reads as to a guest.   sure.py gen1.jsonl N"""
import sys, os, json, time, random; sys.path.insert(0, os.getcwd()); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from src.engine import clankers_core as C
from src.ai.clankers import bot as B
import pos
R = [json.loads(l) for l in open(sys.argv[1])][:int(sys.argv[2])]; out = []; low = []
for r in R:
    for t in r['turns'][-3:]:
        s = pos.up(t['start']); me = t['seat']; s.log = None; b = B.Bot(C.SEATS[me], B.HARD, random.Random(1)); a = time.process_time(); line = b._sure(s)
        if not line: continue
        n = len(s.seats[0].floor) + len(s.seats[1].floor)
        v = [B.tried(s, me, line, k, s.turn + (4 if n < 6 else 2), B.QUICKER if n < 16 else B.QUICKEST) for k in range(12)]
        out.append(sum(v) / 12)
        if out[-1] < .95: low.append((round(out[-1], 2), r['k'], t['turn'], line, r['winner'] == me))
print(len(out), 'sure wins; told as 100%:', sum(x > .995 for x in out), 'mean', round(sum(out) / len(out), 3)); [print(x) for x in low[:12]]
