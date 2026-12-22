"""TREE=compiled python paired.py FROM TO OUT.jsonl SECONDS [TRIES] [ONWARD]   new against old Hard, paired: old plays itself; wherever new would first have moved
otherwise as one of the seats, that match goes on ONWARD times with new in that seat and as often with old. Where it never would, new and old play the same match."""
import base, sys, json, time, random
from base import *
from src.ai.scp.win import winning, staying
from src.ai.scp.bot import choices, think, same
tries = int(sys.argv[5]) if len(sys.argv) > 5 and sys.argv[5].isdigit() and __name__ == "__main__" else 1000; N = int(sys.argv[6]) if len(sys.argv) > 6 and __name__ == "__main__" else 4
def make(seat, spec, seed): b = bot(seat, spec, seed); b.clock = None; return b
NEW, OLD = f'hard:tries={tries}', f'hard:tries={tries},sure=0'
def onward(d, specs, j):
    s = up(d); s.rng = 1234567 + 99991 * j; bots = [make(i, specs[i], 31 * j + i) for i in (0, 1)]
    for deck in s.deck: random.Random(j).shuffle(deck)  # another order of what nobody has seen
    while (w := s.to_move()) is not None: s.do(bots[w[0]].move(s))
    return s.over[0]
def one(k):
    s, g, t = deal(700000 + k); bots = [make(i, OLD, 2 * k + i) for i in (0, 1)]; first = {}; n = 0; look = 0.0
    while (who := s.to_move()) is not None:
        i = who[0]; left = choices(s); n += 1; m = bots[i].move(s)
        if i not in first and len(left) > 1:
            t0 = time.process_time(); w = winning(s, i, 3000); safe = [w] if w else staying(s, i, left, 3000); look = max(look, time.process_time() - t0)
            if w is not None and same(s, w) != same(s, m) or w is None and same(s, m) not in {same(s, x) for x in safe}: first[i] = (down(s), 'win' if w else 'stay', list(m), s.turn)
        s.do(m)
    out = {}
    for i, (d, kind, m, turn) in first.items():
        a = [onward(d, [NEW if j == i else OLD for j in (0, 1)], x) == i for x in range(N)]; b = [onward(d, [OLD, OLD], x) == i for x in range(N)]
        out[i] = dict(kind=kind, turn=turn, new=sum(a) / N, old=sum(b) / N, did=m)
    return dict(k=k, decks=(g, t), over=s.over, n=n, first=out, look=round(look, 3))
if __name__ == '__main__':
    t0 = time.time()
    with open(sys.argv[3], 'a') as f:
        for k in range(int(sys.argv[1]), int(sys.argv[2])):
            f.write(json.dumps(one(k)) + '\n'); f.flush()
            if time.time() - t0 > float(sys.argv[4]): break
