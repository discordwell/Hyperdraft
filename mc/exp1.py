import sys; from play import *
import itertools
mode,n,l0=sys.argv[1],int(sys.argv[2]),sys.argv[3]; l1=sys.argv[4] if len(sys.argv)>4 else l0
D=list(W.DECKS); pairs=[(a,b) for a in D for b in D if a!=b] if len(sys.argv)<6 else eval(sys.argv[5])
R=[]; t=time.time()
for a,b in pairs: R+=job((mode,a,b,list(range(n)),l0,l1)) if not R else (lambda: [r for r in __import__('play').job(("",a,b,list(range(n)),l0,l1))])()
report(f"{mode} {l0} v {l1} ({time.time()-t:.0f}s)",R)
json.dump(R,open(f"/tmp/mc/out_{mode}_{l0}_{l1}.json","w"))
