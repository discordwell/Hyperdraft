import sys, random, time, collections, statistics as S
sys.path.insert(0,'/tmp/mc/proto')
from core import *; import core
from cards import DECKS
from bot import plan
def game(d0,d1,seed,r0,r1,cap=60,show=False,**kw):
    w=new(None,(DECKS[d0],DECKS[d1]),seed,r0); rng=random.Random(seed*7+1); rr=(r0,r1)
    curve=[]
    while w.over is None and w.turn<cap:
        me=w.me; w.rules=rr[me]; t=w.turn
        line=plan(w,rng,**kw)
        for a in line:
            if show: print(t,"NIGHT" if night(w) else "day",me,a)
            apply(w,a)
            if w.over is not None: break
        if w.over is None and w.turn==t: apply(w,("end",))
        curve.append((dark(w),sum(1 for b in w.block if b),w.seats[0].hp,w.seats[1].hp,len(w.seats[0].hand),len(w.mobs)))
        if show: draw(w)
    return w,curve
def draw(w):
    l=lit(w)
    for lv in range(LEVELS):
        r=""
        for x in range(WIDE):
            p=lv*WIDE+x; b=w.block[p]; h=w.here[p]
            c=("#"+b[:4]) if b else ("%s%d:%s%d/%d"%("<>"[w.mobs[h].owner==0],w.mobs[h].owner,w.mobs[h].card.name[:4],w.mobs[h].atk,w.mobs[h].hp) if h else ("*" if w.torch[p] else ("." if l[p] else " ")))
            r+="[%-10s]"%c
        print(r)
    print([ (s.hp,s.mats,len(s.hand),"pick",s.pick) for s in w.seats],"dark",dark(w))
def batch(d0,d1,n,r0,r1,seed0=0,**kw):
    st=collections.Counter(); wins=[0,0,0]; L=[]; first=0; cv=collections.defaultdict(list)
    for i in range(n):
        sw=i%2
        a,b=(d0,d1) if not sw else (d1,d0)
        ra,rb=(r0,r1) if not sw else (r1,r0)
        w,c=game(a,b,seed0+i//2,ra,rb,**kw)
        st.update(w.stats); L.append(w.turn)
        if w.over is None: wins[2]+=1
        else:
            wins[w.over^sw]+=1; first+= w.over==0
        for t,x in enumerate(c): cv[t].append(x)
    return st,wins,L,first,cv
if __name__=="__main__":
    t=time.time(); w,c=game(sys.argv[1],sys.argv[2],int(sys.argv[3]),Rules(),Rules(),show=True)
    print(w.over,w.turn,time.time()-t,w.stats)
