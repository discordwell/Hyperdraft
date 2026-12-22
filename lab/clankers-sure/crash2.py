import sys, os, json, random
sys.path.insert(0, '~/wt/clankers')
os.environ['LAB']='none'
import base
from base import *
from src.ai.clankers import win as W
print(W.__file__)
n = {}
for seed in range(int(sys.argv[1])):
    s = up(json.load(open('crash_646_0.json'))); b = B.make(B.HARD)(C.SEATS[0], random.Random(seed))
    try: m = b.move(s); r = 'ok'
    except TypeError:
        tb = sys.exc_info()[2]; fr = []
        while tb: fr.append(tb.tb_frame); tb = tb.tb_next
        for f in fr:
            if f.f_code.co_name == 'repeats':
                t = f.f_locals['t']; r = f"crash: line {f.f_locals['line']} at {f.f_locals['m']} phase {t.phase} winner {t.winner} me {f.f_locals['self'].me} lives {[q.life for q in t.seats]} asks {len(t.asks)} to_move {C.to_move(t)}"
    n[r] = n.get(r, 0) + 1
for r, c in n.items(): print(c, r)
