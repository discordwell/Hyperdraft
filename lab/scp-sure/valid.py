"""TREE=t0 python valid.py FROM TO   every sure win in quick matches is played by the judge's own line in worlds dealt again, against random and quick answers: it must win each time"""
import base, sys, random, time
import exact as X
from base import *
from src.ai.scp.port import redeal
bad = n = turns = 0; T = [0, 0]; kinds = {}; slow = []
for k in range(int(sys.argv[1]), int(sys.argv[2])):
    s, g, t = deal(k); r = random.Random(k); last = None
    while s.over is None:
        seat, kind = s.to_move()
        if (s.turn, seat) != last and kind == 'main' and seat == s.seat:
            last = (s.turn, seat); turns += 1; t0 = time.process_time(); ok, line, short = X.sure(s, seat); dt = time.process_time() - t0
            if short: print('short', k, s.turn, seat, round(dt, 1))
            if dt > 1: slow.append(round(dt, 1))
            if ok:
                T[seat] += 1; n += 1; kinds[' '.join(line)[:70]] = 1
                for j in range(8):
                    w = s.clone(); redeal(w, seat, random.Random(j)); q = random.Random(j); path = []
                    while w.over is None and w.turn == s.turn:
                        who = w.to_move()[0]
                        if who == seat:
                            x = X.Exact(); v = X.sight(w, seat, seat); fine = x.ask(v)
                            if not fine: path.append('LOST IT'); break
                            m = x.memo[X.key(v)]
                        else: m = q.choice(w.moves()) if j % 2 else quick.pick(w, q)
                        path.append(X.say(w, m)); w.do(m)
                    if w.over is None or w.over[0] != seat: bad += 1; print('BAD', k, s.turn, seat, line, path, w.over); break
        s.do(quick.pick(s, r))
print(turns, 'turns', n, 'sure (guards, thieves)', T, 'bad', bad, 'slow', slow[:20]); print(*list(kinds)[:60], sep='\n')
