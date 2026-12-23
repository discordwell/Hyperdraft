import os,sys,time,cProfile,pstats
sys.path.insert(0, os.getcwd()); sys.path.insert(0, os.path.expanduser('$LEAD/reports/bounds/3'))
import measure as M
from src.ai.mtg.port import PORT
seed,x,y,at=int(sys.argv[1]),sys.argv[2],sys.argv[3],int(sys.argv[4]); levels=tuple(sys.argv[5].split(','))
real=type(PORT).legal; n=[0]
hold={}
def legal(self,g,d):
    t=time.process_time(); r=real(self,g,d); dt=time.process_time()-t
    if dt>0.5 and not hold:
        hold['x']=1; p=cProfile.Profile(); p.enable(); real(self,g,d); p.disable()
        print('slow list',round(dt,2),d.kind,len(r)); pstats.Stats(p).sort_stats('cumtime').print_stats(22)
    return r
type(PORT).legal=legal
for row in M.play("mtg",x,y,seed,levels):
    if row['k']>=at: print(row); break
