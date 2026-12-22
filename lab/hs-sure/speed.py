import base, sys, json, time, random
from base import *
from src.ai.hearthstone.judge import judge
J = judge(); tn = tt = nn = nt = pt = 0
class R: 
    pass
k = 0
for m in matches(sys.argv[1]):
    k += 1
    if k > 40: break
    for seat, t, start, did, b, e in turns(m):
        if t % 3: continue
        w = start.clone(); redeal(w, seat, random.Random(1))
        c = time.process_time(); ls = B.turns(w, seat, J, 8, 14, 1000); pt += time.process_time() - c
        c = time.process_time()
        for i in range(6): B.tried(start, seat, ls[i % len(ls)], J, 4, i); tn += 1
        tt += time.process_time() - c
        c = time.process_time(); x = W.Eyes(start); x.winning(3000); nn += x.looked; nt += time.process_time() - c
print(f"a try {1e6*tt/tn:.0f} us, a position {1e6*nt/nn:.1f} us, so a try is {tt/tn/(nt/nn):.0f} positions; plans {1e6*pt*6/tn:.0f} us a turn")
