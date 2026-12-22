"""asc.py ID TURN N LINES: what play-outs of 2, 4, 8 turns and to the end say of lines (as a guest names them) in a kept match."""
from replay import *
import statistics as S
ident,turn=sys.argv[1],int(sys.argv[2]); N=int(sys.argv[3])
m,c=at(ident,turn); g=m.game; me=m.setup.guest; me=m.seats[me]; rules=m.rules
L={}
for name,moves in json.loads(sys.argv[4]).items():
    ids=c.meant(moves); ids=ids[0] if isinstance(ids,tuple) else ids
    a=m.ahead(ids,me); L[name]=tuple(a["moves"]); print(name,[x.label for x in L[name]])
for turns in (2,4,8,70):
    Q.play_out.__defaults__=(turns,)
    R={n:[rules.try_line(g,me,l,k) for k in range(N)] for n,l in L.items()}
    print(turns,{n:"%.0f%% +-%.0f"%(100*S.mean(x),200*S.pstdev(x)/len(x)**.5) for n,x in R.items()},flush=True)
