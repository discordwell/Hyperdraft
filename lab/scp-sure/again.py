"""TREE=compiled FASTER=2.5 python again.py SET.pkl OUT.pkl PART OF [SPEC] [TRIES]   Hard plays the rest of each turn (the other seat's answers are Hard's too): what it did and what it left"""
import base, os, sys, pickle, time
from base import *
def play(a, spec, j=0):
    s = up(a['pos']); me, turn = a['seat'], s.turn; bots = [None, None]; bots[me] = bot(me, spec, 77 + 1000 * j + a['k']); bots[1 - me] = bot(1 - me, 'hard', 78 + 1000 * j + a['k']); last = -1; mv, ts = [], []
    while s.over is None and s.turn == turn:
        i = s.to_move()[0]
        if i != last: bots[i].clock.begin(); last = i
        t0 = time.process_time(); m = move(bots[i], s); dt = time.process_time() - t0
        if i == me: ts.append(round(dt, 3))
        f = s.cards[m[1]].key if len(m) > 1 and m[0] in ('play', 'use', 'lay', 'door', 'drop', 'break', 'way') else None
        x = ' '.join(map(str, (m[0], f, *m[2:]) if f else m)); mv.append(x if i == me else f'({x})'); s.do(m)
    return dict(won=s.over is not None and s.over[0] == me, lost=s.over is not None and s.over[0] != me, mv=mv, ts=ts, end=down(s))
if __name__ == '__main__':
    P = pickle.load(open(sys.argv[1], 'rb')); part, of = int(sys.argv[3]), int(sys.argv[4]); spec = sys.argv[5] if len(sys.argv) > 5 else 'hard'; n = int(sys.argv[6]) if len(sys.argv) > 6 else 1; out = {}; t0 = time.time()
    for i, a in enumerate(P):
        if i % of != part or i < int(os.environ.get('FROM', 0)): continue
        out[i] = [play(a, spec, j) for j in range(n)]
        if i % 30 == part: print(i, round(time.time() - t0), flush=True); pickle.dump(out, open(sys.argv[2], 'wb'))
    pickle.dump(out, open(sys.argv[2], 'wb')); print('done', len(out), round(time.time() - t0))
