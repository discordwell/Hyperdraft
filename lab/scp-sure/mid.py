"""quick matches: at which decisions do the thieves have a sure win, and checks its line"""
import base, sys, random
import exact as X
from base import *
from src.ai.scp.port import redeal
n = bad = dec = 0; wins = 0; cause = {}
for k in range(int(sys.argv[1]), int(sys.argv[2])):
    s, g, t = deal(k); r = random.Random(k); last = None; had = False
    while s.over is None:
        seat, kind = s.to_move()
        if seat == 1 and s.seat == 1:
            if last != s.turn: had = False; last = s.turn
            dec += 1
            if not had:
                ok, line, short = X.sure(s, 1)
                if ok:
                    had = True; n += 1; print(k, s.turn, kind, s.score, s.money, line, [X.say(s, ('run', p)) + ':' + s.cards[c.card].key for p, c in enumerate(s.cells) if c.card in s.seen])
                    for j in range(20):
                        w = s.clone(); redeal(w, 1, random.Random(j)); q = random.Random(j)
                        while w.over is None and w.turn == s.turn:
                            if w.to_move()[0] == 1:
                                x = X.Exact(); v = X.sight(w, 1, 1)
                                if not x.ask(v): break
                                m = x.memo[X.key(v)]
                            else: m = q.choice(w.moves()) if j % 2 else quick.pick(w, q)
                            w.do(m)
                        if w.over is None or w.over[0] != 1: bad += 1; print('BAD'); break
        s.do(quick.pick(s, r))
    if s.over[0] == 1: wins += 1; cause[(s.over[1], had)] = cause.get((s.over[1], had), 0) + 1
print('decisions', dec, 'sure', n, 'bad', bad, 'thief wins', wins, cause)
