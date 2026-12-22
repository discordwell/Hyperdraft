import sys,time,random; sys.path.insert(0,'.')
from src.ai.finance import registry as R; from src.ai.finance.port import PORT, SEATS
from src.engine import finance_core as C
print(C.__file__[-30:])
g=R.build_match(int(sys.argv[1]),'Vulture Fund','Bull Run',R.BOTS['hard'](1,''),R.BOTS[sys.argv[2]](2,'')); f=g.game; ts={0:[],1:[]}
for b in g.bots.values(): b.clock=time.monotonic
while f.winner is None:
    i=C.to_move(f); b=g.bots[SEATS[i]]; t=time.monotonic(); a=b.decide(f,PORT.decision(f),PORT); ts[i].append(time.monotonic()-t); assert PORT.apply(f,a).ok
for i in (0,1):
    x=sorted(ts[i]); print(i,len(x),'median',round(x[len(x)//2],2),'p90',round(x[len(x)*9//10],2),'max',round(x[-1],2),'all',round(sum(x),1),'turns',f.turn//2)
