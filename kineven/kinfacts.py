"""kindling.py with more in each row: big = own turn of the first grown and first vast one of a and b, two = who led by two candles first, lead = how often the lead changed hands."""
import sys; sys.path.insert(0, '$LEAD/reports/even')
import kindling as K, time
from kindling import *
C = K.C


def play(seed, lists, numbers, first, level):
    order = (first, 1 - first); st = C.new_state(K.book(numbers), tuple([c for c, n in lists[s][1].items() for _ in range(n)] for s in order), seed)
    ms = [K.mind(level or 'hard', i, seed * 2 + 1 + i)[0] for i in (0, 1)]; big = [{}, {}]; two = None; lead = 0; sign = 0; k = 0; t = time.process_time()
    while st.winner is None and st.turn < 140 and k < 3000:
        i = C.to_move(st)[0]; k += 1; T = (st.turn + 1) // 2; C.do(st, ms[i](st))
        for j in (0, 1):
            for b in st.sides[j].beings():
                if b.form.size > 1: big[order[j]].setdefault(str(b.form.size), T)
        d = (st.sides[0].candles - st.sides[1].candles); s = (d > 0) - (d < 0)
        if s and s != sign: lead += sign != 0; sign = s
        if two is None and abs(d) >= 2: two = order[0 if d > 0 else 1]
    return dict(w=None if st.winner is None else order[st.winner], turn=st.turn, empty=st.cause == 'the deck was empty', big=big, two=two, lead=lead, t=round(time.process_time() - t, 2))
