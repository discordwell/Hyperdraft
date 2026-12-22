import sys,json,math,glob
from collections import defaultdict
for pre in sys.argv[1:]:
    M=[json.loads(l) for f in sorted(glob.glob(f'/tmp/pkm/{pre}.*.jsonl')) for l in open(f)]
    if not M: print(pre,'nothing yet'); continue
    n=len(M); w=sum(m['won'] for m in M)/n; by=defaultdict(list)
    for m in M: by[m['x']].append(m['won'])
    print(f"{pre}: X wins {100*w:.0f} in 100 of {n}, give or take {196*math.sqrt(w*(1-w)/n):.0f}; seconds a match X {sum(m['s'][0] for m in M)/n:.1f} Y {sum(m['s'][1] for m in M)/n:.1f}; "+', '.join(f"{k} {100*sum(v)/len(v):.0f}" for k,v in sorted(by.items())))
