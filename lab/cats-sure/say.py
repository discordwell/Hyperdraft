import sys, json
from collections import defaultdict
rows = [json.loads(l) for p in sys.argv[1:] for l in open(p)]
T = defaultdict(lambda: [0, 0, 0, 0]); D = defaultdict(lambda: [0, 0])
turn = {}
for r in rows:
    k = (r['round'], r['phase'])
    if r['sure']:
        c = T[k]; ok = r['move'] in r['sure']
        c[0] += 1; c[1] += ok
        if len(r['sure']) < len(r['legal']): c[2] += 1; c[3] += ok
        u = turn.setdefault((r['match'], r['me'], r['round']), [True, False, r['result']])
        u[0] &= ok; u[1] |= len(r['sure']) < len(r['legal'])
    if r['alive'] is not None and r['alive'] and len(r['alive']) < len(r['legal']):
        d = D[k]; d[0] += 1; d[1] += r['move'] in r['alive']
print('sure: (round, phase) had, kept, had with a wrong move there, kept'); [print(' ', k, v) for k, v in sorted(T.items())]
print('dead: (round, phase) could be averted, averted'); [print(' ', k, v) for k, v in sorted(D.items())]
for rnd in (8, 9, 10):
    us = [u for k, u in turn.items() if k[2] == rnd]; ch = [u for u in us if u[1]]
    print('turns of round', rnd, ': had', len(us), 'kept', sum(u[0] for u in us), '| with a wrong move there', len(ch), 'kept', sum(u[0] for u in ch), 'won the match', sum(u[2] > 0 for u in ch))
