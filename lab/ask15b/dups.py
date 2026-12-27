"""dups.py [games]: the same question on two rows: only the first is ever on top"""
import sys,re; from lib import *
from collections import defaultdict
pl=lambda s: ' '.join(re.findall(r'[a-z]+|\d+',s.lower().replace("'",'').replace('’','')))
for g in sys.argv[1:] or G:
    e=wiki('now',g); d=defaultdict(list)
    for a in e['asks']:
        for w in dict.fromkeys(map(pl,[a['q'],*a['also']])): d[w].append((a['q'], pl(a['q'])==w))
    n=0
    for w,rows in d.items():
        if len(rows)>1: n+=1; print(f" {g}: {w} => "+' | '.join(('!' if t else '')+q for q,t in rows))
    print(g,n)
