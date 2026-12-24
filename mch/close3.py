import sys,random,time,json
sys.path.insert(0,'~/wt/hints')
from multiprocessing import Pool
from collections import defaultdict
from src.engine import minecraft_core as C
from src.cards.minecraft.world import DECKS
from src.ai.minecraft.bot import plan,LEVELS
from src.ai.minecraft.bot import Level
LV=Level(5,4,2)
D=list(DECKS); NB=[d for d in D if d!='builder']
def force(w,s):
    """second turn: mine what is lacking, then close"""
    S=w.seats[s]; t=w.turn
    want=[('torch','sq3'),('torch','sq5'),('wall','sq1')]
    if t//2==1 and not S.acted:
        lack=2-S.mats[1]; lackw=2-S.mats[0]
        if lack>0: C.apply(w,('mine',1))
        elif lackw>0: C.apply(w,('mine',0))
    if t//2==1:
        for r,p in want:
            a=('craft',r,p)
            if a in C.legal(w): C.apply(w,a)
def shut(w,s):
    for a in [('craft','torch','sq3'),('craft','torch','sq5'),('craft','wall','sq1')]:
        if a in C.legal(w): C.apply(w,a)
def one(k):
    seed,f=k; r=random.Random(seed)
    a=['miner','compleated','raider'][seed%3]; b=NB[(seed//5)%4]; s0=(seed//20)%2
    decks=(a,b) if s0==0 else (b,a)
    w=C.new_world((DECKS[decks[0]],DECKS[decks[1]]),seed); did=0
    while w.over is None and w.turn<80:
        s=w.me
        if f==1 and s==s0 and w.turn//2==1 and not did: did=1; shut(w,s)
        for act in plan(w,s,LV,r):
            if act not in C.legal(w): break
            if act[0]=='end' and f==2 and s==s0 and w.turn//2==1: shut(w,s)
            if act[0]=='end' and f==3 and s==s0 and w.turn//2 in(1,2,3): shut(w,s)
            w.log=[]; C.apply(w,act)
            if w.over is not None or w.me!=s: break
    return a,b,f,w.over==s0
if __name__=='__main__':
    t0=time.time();d=defaultdict(list)
    n=int(sys.argv[1])
    with Pool(4) as p:
        for a,b,f,x in p.imap_unordered(one,[(1000+i,f) for i in range(n) for f in (0,2)],2):
            d[a,f].append(x); d['all',f].append(x)
            if time.time()-t0>170:p.terminate();break
    for a in ['miner','compleated','raider']+['all']: print(a,[(len(d[a,f]),round(sum(d[a,f])/len(d[a,f]),3)) for f in(0,2)])
