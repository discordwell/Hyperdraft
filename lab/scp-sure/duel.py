"""TREE=compiled python duel.py A B FROM TO OUT.jsonl SECONDS   both seats of each deal, at the table's clock in CPU seconds: who won, and how long each thought about a move and a turn"""
import base, sys, json, time
from base import *
def play(k, specs):
    s, g, t = deal(800000 + k); bots = [bot(i, specs[i], 4 * k + i) for i in (0, 1)]; last = -1; mv = ([], []); tn = ([], [])
    while (w := s.to_move()) is not None:
        i = w[0]
        if i != last: bots[i].clock.begin(); tn[i].append(0.0); last = i
        t0 = time.process_time(); m = move(bots[i], s); dt = time.process_time() - t0; mv[i].append(round(dt, 3)); tn[i][-1] += dt; s.do(m)
    return dict(won=s.over[0], how=s.over[1], turn=s.turn, decks=(g, t), mv=mv, tn=[[round(x, 3) for x in y] for y in tn])
if __name__ == '__main__':
    a, b = sys.argv[1:3]; t0 = time.time()
    with open(sys.argv[5], 'a') as f:
        for k in range(int(sys.argv[3]), int(sys.argv[4])):
            f.write(json.dumps(dict(k=k, a=a, b=b, ag=play(k, (a, b)), at=play(k, (b, a)))) + '\n'); f.flush()
            if time.time() - t0 > float(sys.argv[6]): break
