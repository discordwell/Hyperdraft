"""dmg.py RUN ...: Drive Home's share of the damage the strong player's runs dealt (drive.ts in the copy records each hit
under the card that fired it): of every hit's amount, and of the health taken off foes."""
import json, sys, collections, os
D = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'out', 'runs')
for name in sys.argv[1:]:
    g = collections.Counter(); h = collections.Counter(); n = 0
    for l in open(f'{D}/{name}.jsonl'):
        r = json.loads(l)
        if 'dmg' not in r: continue
        n += 1
        for k, (a, b) in r['dmg'].items(): g[k] += a; h[k] += b
    tg, th = sum(g.values()), sum(h.values())
    top = ', '.join(f'{k} {100*h[k]/th:.0f}%' for k, _ in h.most_common(4))
    print(f'{name:28s} runs {n:3d}  Drive Home: hits {100*g["Drive Home"]/max(1,tg):.1f}%, health {100*h["Drive Home"]/max(1,th):.1f}%   ({top})')
