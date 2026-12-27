"""deal.py <game> <seed> <times> [you foe]: as `won`, for any deal; then with every sixth move random."""
import sys; sys.path.insert(0,'~/wt/mend2-kindling')
from tests.table import lesson_play as L
g,seed,n,*d=sys.argv[1:]; d=tuple(d) or None
for slips in (0.0,1/6):
    r=[L.after_lesson(g,i,int(seed),d,slips) for i in range(int(n))]
    print(g,d,seed,'slips' if slips else 'whole',sum(x[0] for x in r),'of',n,'middle turn',sorted(x[1] for x in r)[len(r)//2],'broken off',sum(x[2] is not None for x in r),flush=True)
