"""TREE=t0 python scan.py FROM TO OUT   matches of the quick player with itself: every turn with a sure win, or a death in sight that a line of it stops: the position, kept"""
import base, sys, random, pickle, time
import exact as X
from base import *
def scan(k):
    s, g, t = deal(k + 100000); r = random.Random(k); out = []; w = d = None
    while s.over is None:
        seat, kind = s.to_move()
        if seat == s.seat:
            if w != s.turn:
                ok, line, short = X.sure(s, seat, 8000)
                if ok: w = d = s.turn; out.append(dict(k=k, kind='win', decks=(g, t), seat=seat, turn=s.turn, line=line, pos=down(s)))
            if d != s.turn and kind == 'main':
                p = X.passed(s, seat); threat = X.dead(p) if p.over is None else (False, None)
                if threat[0]:
                    ok, line, short = X.stop(s, seat, 400)
                    if ok or not short: d = s.turn
                    if ok: out.append(dict(k=k, kind='death', decks=(g, t), seat=seat, turn=s.turn, line=line, how=threat[1], pos=down(s)))
        s.do(quick.pick(s, r))
    return out
if __name__ == '__main__':
    A = []; t0 = time.time()
    for k in range(int(sys.argv[1]), int(sys.argv[2])): A += scan(k)
    pickle.dump(A, open(sys.argv[3], 'wb')); n = {}
    for a in A: q = (a['kind'], a['seat']); n[q] = n.get(q, 0) + 1
    print(sys.argv[1:3], n, round(time.time() - t0), 's')
