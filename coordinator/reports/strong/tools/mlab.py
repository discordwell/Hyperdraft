"""Minecraft: A against B, the same deck on both sides, every deal from both seats.   mlab.py A B DEALS PROCS [SEED]
A, B: hard | regular | hard:beam=24,lines=24,worlds=8,finals=8,plays=960,far=8,sees=1   (sees: cheats, everything hidden is known)"""
import sys,os,time,random,math,collections; sys.path.insert(0,os.getcwd())
from multiprocessing import Pool
from dataclasses import replace
from src.ai.minecraft import bot as B, registry as R
from src.engine import minecraft_core as C
DECKS=sorted({p[0] for p in R.pairings()}); deal=C.deal_hidden
def level(spec):
    name,_,more=spec.partition(':'); kw={k:int(v) for k,v in (x.split('=') for x in more.split(',') if x)}; sees=kw.pop('sees',0)
    return replace(B.LEVELS[name],**kw),sees
class Mind:
    def __init__(s,spec,seat,seed): (s.level,s.sees),s.seat,s.dice,s.queue,s.t,s.n=level(spec),seat,random.Random(seed),[],0.0,0
    def act(s,w):
        if not s.queue or s.queue[0][0]!=B.key(w):
            t=time.process_time()
            if s.sees: C.LAB.sees=True
            try: s.queue=B.known_part(w,B.plan(w,s.seat,s.level,s.dice))
            finally:
                if s.sees: C.LAB.sees=False
            s.t+=time.process_time()-t; s.n+=1
        return s.queue.pop(0)[1]
def match(x):
    deck,seed,la,lb=x; w=C.new_world((R.deck_list(deck),R.deck_list(deck)),seed); p=[Mind(l,i,seed*7+i) for i,l in enumerate((la,lb))]
    while w.over is None and w.turn<90: C.apply(w,p[w.ask.seat if w.ask else w.me].act(w))
    return x,w.over,w.turn,[(q.t,q.n) for q in p]
def pct(w,n): p=w/n; return f'{100*p:.0f}% of {n} (+-{100*1.96*math.sqrt(max(.05,p*(1-p))/n):.0f})'
if __name__=='__main__':
    la,lb,n,k=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); base=int(sys.argv[5]) if len(sys.argv)>5 else 9000
    jobs=[j for s in range(n) for j in ((DECKS[s%len(DECKS)],base+s,la,lb),(DECKS[s%len(DECKS)],base+s,lb,la))]
    won=[0,0]; by=collections.defaultdict(lambda:[0,0]); t0=time.time(); cpu=[0,0]; turns=0; cb=[0,0]
    with Pool(k) as pool:
        for i,((d,s,x,y),over,turn,info) in enumerate(pool.imap_unordered(match,jobs)):
            me=i and 0; me=0 if (x,y)==(la,lb) and jobs.index((d,s,x,y))%2==0 else 1
            r=float(over==me) if over in (0,1) else .5; won[0]+=r; won[1]+=1; by[d][0]+=r; by[d][1]+=1; turns+=turn
            for j in (0,1): cpu[j]+=info[me][j]; cb[j]+=info[1-me][j]
    print(la,'v',lb,pct(*won),f'{time.time()-t0:.0f} s, {turns/won[1]:.0f} turns; cpu a plan {cpu[0]/max(1,cpu[1]):.2f} v {cb[0]/max(1,cb[1]):.2f} s |','; '.join(f'{d} {100*a/m:.0f}/{m}' for d,(a,m) in sorted(by.items())))
