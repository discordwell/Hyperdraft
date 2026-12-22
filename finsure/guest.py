import sys, random, time
from one import at, see, C
from src.ai.finance import bot as B
from src.ai.finance.port import SEATS
for seed, turn in ((1030, 8), (1009, 10), (1023, 18), (1010, 12), (1005, 12)):
    f, r, m = at(sys.argv[3], sys.argv[2], seed, turn)
    b = B.Bot(SEATS[r['seat']], 'hard', random.Random(1)); t = time.time(); L = b.lines(f, 3.0); print(seed, turn, f'{time.time()-t:.2f}s', len(L)); [print('   ', '; '.join(a.label for a in l)) for l in L[:3]]
