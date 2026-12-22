"""valid.py GAMES PROCS N: is the bound ever wrong? Every win the uncut search finds must be allowed by it at every step."""
import sys; sys.argv, A = ["x"], sys.argv
from lab import *
import src.ai.minecraft.oracle as O
def one(x):
    out=[]
    for w,acts in replay(x):
        me=w.me
        for st in (O.blind(w,me),):
            t0=time.process_time(); a=O.sure(st,me,8000,True,False); t1=time.process_time(); b=O.sure(st,me,8000); t2=time.process_time()
            bad=None
            if a[0]:
                c=st.copy()
                if not O.can_do(c,me): bad=(x["seed"],w.turn,0,a[0])
                for i,m in enumerate(a[0]):
                    if bad: break
                    C.apply(c,m)
                    if c.over is None and not O.can_do(c,me): bad=(x["seed"],w.turn,i+1,a[0])
            out.append((a[0] is not None,a[1],a[2],b[0] is not None,b[1],b[2],t1-t0,t2-t1,bad))
    return out
if __name__=="__main__":
    xs=[json.loads(l) for l in open(A[1])][:int(A[3])]
    with mp.Pool(int(A[2])) as p: r=[q for z in p.imap_unordered(one,xs) for q in z]
    print(len(r),"turns; uncut: wins",sum(q[0] for q in r),"full",sum(q[2] for q in r),"tried",sum(q[1] for q in r),"| cut: wins",sum(q[3] for q in r),"full",sum(q[5] for q in r),"tried",sum(q[4] for q in r),"us",round(sum(q[7] for q in r)/sum(q[4] for q in r)*1e6,1),"v",round(sum(q[6] for q in r)/sum(q[1] for q in r)*1e6,1))
    for q in r:
        if q[8]: print("WRONG",q[8])
        if q[0]!=q[3]: print("differs",q[:6])
