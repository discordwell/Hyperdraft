import sys; f,n=sys.argv[1],int(sys.argv[2]); sys.argv=['x']
from lab import *
import cProfile,pstats
S=[json.loads(l) for l in open(f) if l.startswith('{"slow')]; r=S[n]; print({q:v for q,v in r.items() if q!="log"})
w=again(r,r["i"]); d=PORT.decision(w.g); b=bot(d.seat,"hard",3); b.patience.begin(); pr=cProfile.Profile(); t=time.perf_counter(); a=pr.runcall(ask,b,w.g,d); print(a.label,round(time.perf_counter()-t,1)); pstats.Stats(pr).sort_stats("cumulative").print_stats(45)
