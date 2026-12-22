import json,sys
from collections import Counter
for fn in sys.argv[1:]:
    R=[json.loads(l) for l in open(fn)]
    S=[r for r in R if r['sure']]; w=[r for r in S if r['won']]
    L=Counter(); T=Counter()
    for r in S:
        n=sum(1 for x in r['sure'] if x[0]!='EACH OF'); n='1' if n==1 else '2-3' if n<4 else '4+'
        L[n]+=1; T[n]+=r['won']
    act=[r for r in R if not r['won'] and r.get('dead')]; st=[r for r in act if r.get('stop')]
    ok=[r for r in R if not r['won'] and r.get('idle') and not r.get('dead')]
    print(fn,'matches',len({(r['seed'],r['A']) for r in R}),'turns',len(R),'| sure',len(S),'taken',len(w),{k:f'{T[k]}/{L[k]}' for k in sorted(L)},'| won without',sum(r['won'] and not r['sure'] for r in R),
      '| dead at end',len(act),'of which stoppable',len(st),'; stopped',len(ok),'-> stoppable',len(st)+len(ok),'taken',len(ok))
