"""TREE=t1 python trace.py SET.pkl I   Hard plays the turn, and what its look says at each decision"""
import base, sys, pickle, random, time
from base import *
import exact as X
from src.ai.scp import win as W
from src.ai.scp.bot import choices
P = pickle.load(open(sys.argv[1], 'rb')); a = P[int(sys.argv[2])]; s = up(a['pos']); me, turn = a['seat'], s.turn
from dbg2 import show
print(a['line'], a.get('how'), a['decks']); bots = [bot(i, 'hard', 77 + (i != me) + a['k']) for i in (0, 1)]
while s.over is None and s.turn == turn:
    i = s.to_move()[0]
    if i == me and len(choices(s)) > 1:
        L = W.Look(s, me, 3000, W.DULL); c = choices(s); m = L.staying(c); p = X.passed(s, me)
        print('   ', s.to_move()[1], 'acts', s.acts, 'danger', L.danger(), 'dead if passed', X.dead(p)[1] if p else '-', 'safe', [X.say(s, x) for x in m] if len(m) < len(c) else f'all {len(c)}', 'left', L.nodes, 'judge', X.stop(s, me, 600)[1])
    was = s.clone(); m = move(bots[i], s); print(X.say(s, m) if i == me else f'({X.say(s, m)})'); s.do(m)
    if i == me and s.seat == me and s.over is None and s.to_move()[0] == me and len(choices(was)) > 1:
        A = W.Look(was, me, 20000); A1 = W.Look(s, me, 20000)
        if A.danger() and any(A.all_stay(A.here, m, d) for d in range(4)) and not any(A1.stays(A1.here, d) for d in range(4)):
            print('  LOST THE WAY HERE. It thought:'); d = next(d for d in range(4) if A.all_stay(A.here, m, d)); show(A, A.after(A.here, m)[0], d, me)
