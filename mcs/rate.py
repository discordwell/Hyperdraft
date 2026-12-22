import sys; sys.argv, A = ["x"], sys.argv
from lab import *
import src.ai.minecraft.oracle as O
xs=[json.loads(l) for l in open(A[1])][:4]; n=t=0; m=0; tm=0
for x in xs:
    for w,acts in replay(x):
        st=O.blind(w,w.me); t0=time.process_time(); r=O.sure(st,w.me,3000); t+=time.process_time()-t0; n+=r[1]
        t0=time.process_time()
        for _ in range(100): B.value(st,0)
        tm+=time.process_time()-t0; m+=100
print(n,"tried",round(t/n*1e6,1),"us each; value",round(tm/m*1e6,1))
