import os,sys,time,collections
sys.path.insert(0, os.getcwd()); sys.path.insert(0, os.path.expanduser('$LEAD/reports/bounds/3'))
import measure as M
from src.ai.mtg import combat as C, worth as W
n=collections.Counter(); per=collections.Counter()
mk=C._Work; made=[]
class Work(mk):
    def __init__(self,limit=0):
        super().__init__(limit); made.append(self)
C._Work=Work
real=C.plan_attack
def plan(s,score=C.default_score,work=C.WORK):
    made.clear(); r=real(s,score,work); a=[w for w in made]
    n['plans']+=1; n['spare out']+=a[1].out; per['max spare']=max(per['max spare'],a[1].spent); 
    if any(w for w in s.planeswalkers): n['with walkers']+=1
    n['spent before arm > 25k']+= (r.work>25000)
    return r
C.plan_attack=plan
seed,x,y=int(sys.argv[1]),sys.argv[2],sys.argv[3]
t=time.process_time(); top=0
for row in M.play("mtg",x,y,seed,tuple(sys.argv[4].split(','))): 
    top=max(top,row['cpu'])
    if time.process_time()-t>400: break
print(seed,dict(n),dict(per),'last',row['k'],row['turn'],'worst decision',top,'total',round(time.process_time()-t))
