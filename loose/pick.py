import sys
sys.path.insert(0, sys.argv[1]); 
import src.ai.draft.drafter as d
print(d.__file__)
import random
x = d.Drafter(1)
names = list(d.RATINGS)[:200]
x.pool = names[:20]
dep = x.depth()
bad = 0
for n in names:
    try: x.worth(n, dep, ("W", "U"), 0.8)
    except TypeError as e: bad += 1; last = e
print(bad, "of", len(names), "threw", last if bad else "")
