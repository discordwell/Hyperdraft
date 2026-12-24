import sys,random,itertools,time
sys.path.insert(0,'~/wt/hints')
from multiprocessing import Pool
from src.ai.cat_house import bot as B
from src.cards.cats.house import DECKS
from src.engine import cat_house as E
ks=[k for k in DECKS if k!='Couch Empire']
def one(s):
    rng=random.Random(s); a,b=rng.sample(ks,2)
    d=[(DECKS[k].head,tuple(rng.sample(DECKS[k].cats,14))) for k in (a,b)]
    h=E.deal(tuple(d),s); half=None; r10=None; scr=[0,0]; bowl=[]
    while h.phase!=E.OVER:
        if h.round==6 and half is None: half=(E.couch(h,0)-E.couch(h,1),E.score(h,0)-E.score(h,1))
        if h.round==10 and r10 is None: r10=E.score(h,0)-E.score(h,1)
        me=E.to_move(h); mv=E.legal(h)
        if len(mv)>1:
            f=B.search(h,me,500,rng); m=max(mv,key=lambda m:f[m][0] if m in f else -1)
        else: m=mv[0]
        if h.phase==E.ANSWER:
            t=h.trick; ld,_,_=E.compare(h,t.lead,m>>2,t.place); w=h.leader if ld else 1-h.leader
            bowl.append((h.round,t.place,h.cats[t.lead].breed,ld,E.sick(h,w)))
        E.play(h,m)
    return a,b,half,r10,E.score(h,0),E.score(h,1),E.sick(h,0),E.sick(h,1),bowl
if __name__=='__main__':
    t=time.time(); R=[]
    with Pool(3) as p:
        for r in p.imap_unordered(one,range(20000,20400)):
            R.append(r)
            if time.time()-t>160: p.terminate(); break
    n=len(R); w=lambda r:1 if r[4]>r[5] else .5 if r[4]==r[5] else 0
    print(n,'first leader wins',sum(map(w,R))/n)
    print('winner avg',sum(max(r[4],r[5]) for r in R)/n,'loser',sum(min(r[4],r[5]) for r in R)/n)
    m=sorted(abs(r[4]-r[5]) for r in R); print('margins',m[n//4],m[n//2],m[3*n//4])
    print('sick at end',sum(r[6]+r[7] for r in R)/2/n)
    for i,nm in ((0,'couch'),(1,'points')):
        for lo,hi in ((1,2),(3,5),(6,99)):
            x=[w(r) if r[2][i]>0 else 1-w(r) for r in R if lo<=abs(r[2][i])<=hi]; print(nm,'ahead at half',lo,hi,len(x),sum(x)/max(1,len(x)))
    x=[w(r) if r[2][0]>0 else 1-w(r) for r in R if r[2][0] and 'karen' not in r[:2]]; print('no karen couch ahead',len(x),sum(x)/max(1,len(x)))
    x=[w(r) if r[3]>0 else 1-w(r) for r in R if abs(r[3])>=4]; print('4 ahead r10',len(x),sum(x)/len(x))
    L=[b for r in R for b in r[8]]; print('lead wins',sum(b[3] for b in L)/len(L))
    for rd in range(1,11): print(rd,[sum(1 for b in L if b[0]==rd and b[1]==p) for p in (0,1,2)])
