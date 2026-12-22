"""same.py n: with no clock, the bot picks the same moves with and without the memo"""
from dl import *
def run(seed,memo):
    a,b=pairs[seed%100]; g=deal(seed,a,b); bots=[P.Player(s,"hard",bot_rng(seed+7*s),lambda:0.0) for s in (0,1)]; log=[]
    while g.over is None and g.ask is not None and g.turn<60:
        m=bots[g.ask.seat].move(g); log.append(m); D.apply(g,m)
    return log
real=B.Mind.strike
def plain(s,att,able,life,my,back=None,must=(),effort=40): return C.strike(att,able,life,my,back,must,effort)
n=0
for seed in range(1,int(sys.argv[1])+1):
    t=time.perf_counter(); B.Mind.strike=real; x=run(seed,1); t1=time.perf_counter(); B.Mind.strike=plain; y=run(seed,0); t2=time.perf_counter(); print(seed,x==y,len(x),round(t1-t,1),round(t2-t1,1))
