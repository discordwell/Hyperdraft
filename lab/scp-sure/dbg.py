import base, sys, pickle, random
from base import *
import exact as X
from src.ai.scp import win as W
P = pickle.load(open('qset.pkl', 'rb')); a = P[int(sys.argv[1])]; s = up(a['pos']); me = a['seat']
want = sys.argv[2]
L = W.Look(s, me, 30000)
m = next(m for m in s.moves() if X.say(s, m) == want)
def show(L, w, deep, ind=1):
    if w.over or ind > 14: print(' ' * ind, 'over', w.over); return
    if w.seat != me: print(' ' * ind, 'TURN PASSED', w.score, [(w.cards[c.card].key if c.card >= 0 else '-', c.heat) for c in w.cells]); return
    seat, kind = w.to_move()
    if seat != me:
        for x in L.replies(w)[-1:]: print(' ' * ind, '(reply)', [w.cards[d].key for d in (x.run.path if x.run else [])]); show(L, x, deep, ind + 1)
        return
    if kind == 'main':
        ms = [W.END] + (L.useful(w, me, True) if deep > 0 else [])
    else: ms = w.moves()
    for x in ms:
        d = deep - (kind == 'main' and x != W.END)
        if L.all_stay(w, x, d): print(' ' * ind, X.say(w, x), 'money', w.money, 'hand', len(w.hand[1])); show(L, L.after(w, x)[0], d, ind + 1); return
    print(' ' * ind, 'none', deep)
for deep in range(6):
    if L.all_stay(L.here, m, deep):
        print('safe at', deep); w = L.after(L.here, m)[0]; show(L, w, deep); break
