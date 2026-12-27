"""TREE=t1 python recall.py SET.pkl [-v]   the bot's own look against the judge: which sure wins it finds, which ways out, and in what time"""
import base, sys, pickle, time
from base import *
from src.ai.scp import win as W
from src.ai.scp.bot import choices
P = pickle.load(open(sys.argv[1], 'rb')); T = {}; ts = []; N = int(sys.argv[3]) if len(sys.argv) > 3 else 3000
for i, a in enumerate(P):
    s = up(a['pos']); me = a['seat']; L = W.Look(s, me, N, W.LAID if a['kind'] == 'win' else W.DULL); t0 = time.process_time()
    if a['kind'] == 'win': m = L.winning(); ok = m is not None
    else: left = choices(s); m = L.staying(left); ok = len(m) < len(left)
    dt = time.process_time() - t0; ts.append(dt); t = T.setdefault(a['sort'], [0, 0, 0]); t[0] += ok; t[1] += 1; t[2] += L.nodes < 0
    if not ok and '-v' in sys.argv: print(i, a['sort'], a['turn'], a['pos']['score'], a['line'], a.get('how'), 'left', L.nodes, round(dt, 2))
ts.sort(); print({k: f'{x[0]} of {x[1]}, out of room {x[2]}' for k, x in T.items()}, 'mean', round(sum(ts) / len(ts), 4), 'p90', round(ts[len(ts) * 9 // 10], 3), 'max', round(ts[-1], 3))
