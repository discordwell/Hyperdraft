import os,sys,time,cProfile,pstats
sys.path.insert(0, os.getcwd()); sys.path.insert(0, os.path.expanduser('$LEAD/reports/bounds/3'))
import measure as M
from src.ai.mtg import bot as B
seed,x,y,at=int(sys.argv[1]),sys.argv[2],sys.argv[3],int(sys.argv[5])
real=B.Bot.decide; k=[-1]
def decide(self,g,d,port):
    k[0]+=1
    if k[0]!=at: return real(self,g,d,port)
    p=cProfile.Profile(); p.enable(); r=real(self,g,d,port); p.disable()
    s=pstats.Stats(p); s.sort_stats('cumtime').print_stats(32); s.sort_stats('tottime').print_stats(14); return r
B.Bot.decide=decide
for row in M.play("mtg",x,y,seed,tuple(sys.argv[4].split(','))):
    if row['k']>=at: print(row); break
