import exact as X
from src.ai.scp import win as W
def show(L, w, deep, me, ind=1):
    if w.over or ind > 14: print(' ' * ind, 'over', w.over); return
    if w.seat != me: print(' ' * ind, 'TURN PASSED', w.score, [(w.cards[c.card].key if c.card >= 0 else '-', c.heat) for c in w.cells]); return
    seat, kind = w.to_move()
    if seat != me:
        for x in L.replies(w)[-1:]: print(' ' * ind, '(reply)', [w.cards[d].key for d in (x.run.path if x.run else [])]); show(L, x, deep, me, ind + 1)
        return
    if kind == 'main':
        ms = [W.END] + (L.useful(w, me, True) if deep > 0 else [])
    else: ms = w.moves()
    for x in ms:
        d = deep - (kind == 'main' and x != W.END)
        if L.all_stay(w, x, d): print(' ' * ind, X.say(w, x), 'money', w.money, 'hand', len(w.hand[1])); show(L, L.after(w, x)[0], d, me, ind + 1); return
    print(' ' * ind, 'none', deep)
