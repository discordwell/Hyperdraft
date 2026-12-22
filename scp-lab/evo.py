"""evolve quick params on the real decks. evo.py seconds out.json [seed]"""
import sys, json, time, random, os
sys.path.insert(0,'~/scp-lab')
import qk
from qk import *
def jitter(p,r,k): return {a:v+r.gauss(0,k*(abs(v)*.6+.25)) for a,v in p.items()}
def fit(side,me,foes,seed,n):
    w=0
    for j in range(n):
        g=SITES[(seed+j)%4]; h=CREWS[(seed+j)//4%4]; f=foes[-1-(j%len(foes))]
        s=play(g,h,seed+j,me if side==0 else f, me if side==1 else f)
        w+=(s.over[0]==side)+.03*(s.score[side]/C.TARGET[side]-s.score[1-side]/C.TARGET[1-side])
    return w
def evolve(secs,seed=1,gp=None,tp=None,pop=20,n=48):
    r=random.Random(seed); gp,tp=dict(gp or Q.GUARD),dict(tp or Q.THIEF); olds=[[gp],[tp]]; t=time.time(); k=0
    while time.time()-t<secs:
        frac=(time.time()-t)/secs
        for side in (0,1):
            me=[gp,tp][side]; foes=olds[1-side][-4:]; base=r.randrange(1<<30)
            cand=[me]+[jitter(me,r,.4*(1-frac)+.1) for _ in range(pop)]
            sc=[fit(side,c,foes,base,n) for c in cand]
            top=sorted(range(len(cand)),key=lambda i:-sc[i])[:5]
            new={a:sum(cand[i][a] for i in top)/len(top) for a in me}
            if side==0: gp=new
            else: tp=new
            olds[side].append(new)
        k+=1
    return gp,tp,k
if __name__=='__main__':
    gp,tp,k=evolve(float(sys.argv[1]),int(sys.argv[3]) if len(sys.argv)>3 else 1)
    json.dump([gp,tp],open(sys.argv[2],'w')); print(k,'rounds')
    print({a:round(v,2) for a,v in gp.items()}); print({a:round(v,2) for a,v in tp.items()})
    table(gp,tp,n=40)
