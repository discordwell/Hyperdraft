import sys; sys.path.insert(0,'~/wt/wiki-frame')
from src.ai.draft.run import *
from src.engine.draft_run import *
hit=n=0
for seed in range(25):
    for lv in ("regular","hard"):
        try: run=Drafting(Run("a"*16,seed)); 
        except TypeError as e: print(e); break
        look=[]
        while run.pod.pack:
            run.pick(run.pod.pack[:2])
            if len(look)==0 and run.pod.round==1: look=[r["colours"] for r in run.around()]
            if run.phase!="draft" and run.phase!="pick": break
        for k in (1,2,3):
            cols={c for c,v in run._lands(k).items() if v}
            n+=1; hit+= set(look[k-1])==cols
        break
print(hit,n)
