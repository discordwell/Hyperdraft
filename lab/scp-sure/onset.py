"""TREE=compiled python onset.py SET.pkl PART OF OUT.jsonl SECONDS [TRIES] [N]   from each turn with a death in sight the match goes on to its end: new Hard in that seat and old Hard in it, against old Hard, in the same worlds"""
import base, sys, json, time, pickle, random
from base import *
from paired import onward
import paired
tries = int(sys.argv[6]) if len(sys.argv) > 6 else 500; N = int(sys.argv[7]) if len(sys.argv) > 7 else 2
paired.NEW, paired.OLD = f'hard:tries={tries}', f'hard:tries={tries},sure=0'
P = pickle.load(open(sys.argv[1], 'rb')); t0 = time.time()
with open(sys.argv[4], 'a') as f:
    for i, a in enumerate([a for a in P if a['kind'] == 'death']):
        if i % int(sys.argv[3]) != int(sys.argv[2]): continue
        me = a['seat']; f.write(json.dumps(dict(i=i, seat=me, new=[onward(a['pos'], [paired.NEW if j == me else paired.OLD for j in (0, 1)], x) == me for x in range(N)], old=[onward(a['pos'], [paired.OLD] * 2, x) == me for x in range(N)])) + '\n'); f.flush()
        if time.time() - t0 > float(sys.argv[5]): break
