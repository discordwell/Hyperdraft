import json,sys,math
from collections import defaultdict
for f in sys.argv[1:]:
    R=[json.loads(l) for l in open(f) if l.startswith("{")]
    if not R: print(f,"nothing"); continue
    x=[r["won"] for r in R]; n=len(x); p=sum(x)/n; by=defaultdict(list)
    for r in R: by[r["deck"]].append(r["won"])
    print(f"{f}: {100*p:.0f}% of {n} (+-{196*math.sqrt(max(p*(1-p),.05)/n):.0f}), T {sum(r['T'] for r in R)/n:.0f}, {sum(r['s'] for r in R)/n:.0f} s",
          *(f"{k} {sum(r[k] for r in R)/n:.1f}" for k in ("asked","lines","looks","think") if k in R[0]), "|", *(f"{d} {sum(v):g}/{len(v)}" for d,v in sorted(by.items())))
