"""judge.py COUNT DEATHS MATCHES AGAIN...   what those turns came to"""
import base, sys, json
from base import *
wins = {(x['seed'], x['turn']) for x in map(json.loads, open(sys.argv[1])) if x['line']}
ways = {(x['seed'], x['turn']) for x in map(json.loads, open(sys.argv[2])) if x['way']} - wins
at = {}
want = wins | ways; seeds = {s for s, _ in want}
for m in matches(sys.argv[3]):
    if m['seed'] in seeds:
        for seat, t, start, did, before, end in turns(m):
            if (m['seed'], t) in want: at[m['seed'], t] = start
for p in sys.argv[4:]:
    w = d = nw = nd = 0; bad = []
    for x in map(json.loads, open(p)):
        k = (x['seed'], x['turn'])
        if k not in at: continue
        g = at[k].clone(); seat = g.active; before = g
        for mv in x['did']:
            before = g.clone(); g.do(Move(*mv))
        won = g.over and g.winner == seat
        if k in wins:
            nw += 1; w += won
            if not won: bad.append(('win', *k, x['k']))
        else:
            nd += 1; e = W.Eyes(before)
            ok = won or tuple(x['did'][-1])[0] == 'end' and not (g.over or e.dies(e.world, 4000)); d += ok
            if not ok: bad.append(('death', *k, x['k']))
    print(f"{p.split('/')[-1]}: sure wins {w} of {nw}; deaths stopped {d} of {nd}"); print('   ', bad[:60] if len(bad) < 90 else len(bad))
