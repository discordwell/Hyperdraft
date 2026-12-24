exec(open('/tmp/t2.py').read().split("for nm,a in")[0])
from src.ai.pokemon.think import *
def vals(g,me=0,n=60):
    """each first move: won when played to the end by the policy, value at horizon"""
    b=Bot("p1","hard",random.Random(0))
    return b
for p,a,d in (((4,4),A3,D),((3,5),A3,D2)):
    g=pos(p,a,d,("Fire Energy",),("Iono",))
    for nm,e in (("old",old),("new",new)):
        B.EFFORTS["hard"]=e
        b=Bot("p1","hard",random.Random(0)); h=g.copied()
        while h.turn==9 and C.mover(h)==0:
            m=b.move(h); print(nm,p,words(h,0,m))
            for t in b.tried[:6]: print('   %.3f %.3f %d %s'%(t.mean,t.prior,len(t.won),words(h,0,t.move)))
            C.make(h,m)
