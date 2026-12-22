"""left7.py FRESH MATCHES   the deaths new Hard left standing in matches it was not tuned on, and what it does when asked again"""
import base, sys, json, random
from base import *
from src.table import patience
want = {(x['seed'], x['A'], x['turn']): x for x in map(json.loads, open(sys.argv[1])) if x['lv'] == 'hard' and x.get('way') and x['left']}
for m in matches(sys.argv[2]):
    if not any(k[0] == m['seed'] and k[1] == m['A'] for k in want): continue
    for seat, t, start, did, before, end in turns(m):
        x = want.get((m['seed'], m['A'], t))
        if not x: continue
        e = W.Eyes(before); its = next((n for n in (250, 500, 1500, 3000, 6000) if e.dies(e.world, n)), None) if did[-1] == END else 'own turn'
        s = W.Eyes(start); ways = s.ways_out(s.world, 6000, 3); at = [n for n in (1500, 3000, 6000, 12000, 24000) if W.Eyes(start).ways_out(s.world, n, 1)]
        g = start.clone(); turned = []
        for i, mv in enumerate(did[:-1]):
            g.blind = False; g.do(mv)
            if g.blind: turned.append((i + 1, bool(W.Eyes(g).ways_out(W.Eyes(g).world, 6000, 1)) if not g.over and g.ask is None else 'asks'))
        again = []
        for k in range(4):
            n = start.clone(); b = B.Bot(seat, B.LEVELS['hard'], random.Random(k)); last = n
            while not n.over and n.turn == t: last = n.clone(); mv = b.move(n); n.blind = False; n.do(mv)
            again.append('won' if n.over and n.winner == seat else 'lost' if n.over else 'left' if W.Eyes(last).dies(W.Eyes(last).world, 4000) else 'held')
        print(f"==== {m['seed']} {m['A']} turn {t}: seen with {its}; lost {x['lost']}; a way out found with {at}; after what it turned up a way out: {turned} of {len(did)}; again: {again}")
        print(show(start)); print('DID', named(start, did)); print('OUT', [named(start, w) for w in ways[:1]])
