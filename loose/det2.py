import sys; sys.path.insert(0,'.'); sys.path.insert(0,'tests/ai/mtg')
import importlib, time, json
m=importlib.import_module('tests.ai.mtg.test_puzzles')
F=importlib.import_module('src.ai.core.fork')
last=[None]; real=F._sha256
def keep(t): last[0]=t; return real(t)
F._sha256=keep
p=[x for x in m.POSITIONS if x['id']=='mtg-keeps-a-good-seven'][0]
t=time.time(); n=0; first=None; seen={}
while time.time()-t<60:
    g=m.build(p).game; h=m.state_digest(g); n+=1
    if h not in seen:
        seen[h]=(last[0],n)
        if len(seen)==2:
            (a,_),(b,_)=seen.values()
            i=next((k for k,(x,y) in enumerate(zip(a,b)) if x!=y),min(len(a),len(b)))
            print('at',i,'\nA',a[max(0,i-150):i+120],'\nB',b[max(0,i-150):i+120]); break
print(n,'built',len(seen),'digests')
