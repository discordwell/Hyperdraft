"""LAB=n python one.py K TURN   the win search on one held-out turn, without a clock and with the table's"""
import base, sys, json, time, random
from base import *
from src.ai.clankers import win as W
k, turn = int(sys.argv[1]), int(sys.argv[2])
u = next(u for l in open('g_held.jsonl') for u in json.loads(l)['turns'] if (u['k'], u['turn']) == (k, turn))
s = up(u['start']); me = u['seat']
for nodes in (3000, 4500, 6000, 9000, 20000):
    t = time.perf_counter(); r = W.winning(W.in_sight(s, me), me, nodes, lambda: False); print(nodes, round(time.perf_counter() - t, 2), 's', r and len(r))
for j in range(4):
    s = up(u['start']); b = [B.make(B.HARD)(C.SEATS[i], random.Random(9000 * j + k * 40 + turn + i)) for i in (0, 1)]; pat = Patience('hard'); last = -1; ts = []
    for x in b: x.clock = pat
    while (w := C.to_move(s)) is not None and s.turn == turn:
        if w[0] != last: pat.begin(); last = w[0]
        t = time.perf_counter(); m = b[w[0]].move(s); ts.append(round(time.perf_counter() - t, 2)); C.do(s, m)
    print('won' if s.phase == 'over' and s.winner == me else 'not won', ts)
