"""cost.py SNAP COUNT MATCHES: for each sure win the positions the search needs, by how far it is; for the other turns what it spends"""
import sys, json, time
sys.path.insert(0, f'/tmp/finsure/snap/{sys.argv[1]}'); sys.path.insert(0, '/tmp/finsure')
from src.engine import finance_core as C
from src.cards.finance import floor as F
from src.ai.finance import win as W
from gen import fz
M = {(r['seed'], r['da'], r['db'], r['A']): r for r in map(json.loads, open(sys.argv[3]))}
need = []; idle = []
for r in map(json.loads, open(sys.argv[2])):
    m = M[r['seed'], r['da'], r['db'], r['A']]
    f = C.new_floor(r['seed'], (F.deck(r['da']), F.deck(r['db'])))
    for x in m['moves'][:r['at']]: C.apply(f, fz(x))
    s = W.Search(r['seat'], 8000, W.unseen_orders(f, r['seat'])); g = [W.blind(f, r['seat'])]; far = s.far(g); t = time.process_time(); line = s.line(g); t = time.process_time() - t
    (need if line else idle).append((round(far), s.looked, round(t * 1000)))
print('sure: far, looked, ms', sorted(need)); 
from collections import defaultdict
b = defaultdict(list)
for far, n, ms in idle: b[min(5, max(-3, far // 4))].append((n, ms))
for k in sorted(b): print('far', k * 4, 'turns', len(b[k]), 'looked mean', sum(n for n, _ in b[k]) // len(b[k]), 'all of it', sum(n >= 7990 for n, _ in b[k]), 'ms mean', sum(x for _, x in b[k]) // len(b[k]), 'max', max(x for _, x in b[k]))
