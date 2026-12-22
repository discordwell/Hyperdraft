"""recall.py COUNT MATCHES   how many positions the claimed wins need, and how far they looked at the start"""
import base, sys, json, time
from base import *
cnt = [x for x in map(json.loads, open(sys.argv[1])) if x['line']]
by = {m['seed']: m for m in matches(sys.argv[2])}
rows = []
for x in cnt:
    for seat, t, start, did, before, end in turns(by[x['seed']]):
        if t != x['turn']: continue
        w, traps = W.veiled(start, seat); s = W.Search(seat, traps, 10**6); far = s.far(w); cost = 10**6 - s.nodes
        c = time.process_time(); e = W.Eyes(start); e.winning(40000); c = time.process_time() - c
        need = next((n for n in (100, 200, 400, 800, 1500, 3000, 6000, 12000, 24000) if W.winning(start, n)), 99999)
        rows.append((need, far, len(x['line']), x['won'], x['seed'], t, W.CARDS['hero_' + start.sides[seat].cls].cls, bool(W._hidden(w.sides[1 - seat])), e.looked, round(c * 1000), cost))
rows.sort()
for r in rows: print(*r)
