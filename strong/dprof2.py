import sys,random,time,cProfile,pstats
sys.path.insert(0,'~/wt/strong'); sys.path.insert(0,'$LEAD/reports/strong'); sys.argv=['x','a','b','1','1']
import dlab as L
def run():
    out=[]
    for d in ('WU','RG'):
        out.append(L.match((d,7001,'think:tries=200','hard')))
    return out
t=time.process_time()
p=cProfile.Profile(); r=p.runcall(run); print([(x[1:]) for x in r], time.process_time()-t); pstats.Stats(p).sort_stats('tottime').print_stats(22)
