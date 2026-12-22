"""Kindling, today's bot: A against B, the same deck on both sides, every deal from both seats.   k2.py A B DEALS PROCS [SEED]
A, B: hard | regular | hard:turns=240,deals=24,again=120,ahead=2,tidy=12,sees=1   (sees: cheats, everything hidden is known)"""
import sys,os,time,random,math,collections,dataclasses; sys.path.insert(0,os.getcwd())
from multiprocessing import Pool
from src.engine import kindling_core as C
from src.cards.kindling import BOOK,DECKS
from src.ai.kindling import port as P, bot as B
NAMES=sorted(DECKS); SEES=[False]; _deal=P.redeal
def redeal(world,who,rng):
    if not SEES[0]: _deal(world,who,rng)
B.redeal=redeal
def mk(spec,seat,rng):
    name,_,more=spec.partition(':'); kw=dict(x.split('=') for x in more.split(',') if x); sees=bool(int(kw.pop('sees','0')))
    base=getattr(B,name.upper()); e=dataclasses.replace(base,**{k:type(getattr(base,k))(float(v)) for k,v in kw.items()})
    return B.Bot(P.SEATS[seat],e,rng),sees
def match(x):
    i,deck,seed,la,lb,mine=x; st=C.new_state(BOOK,(DECKS[deck].cards,DECKS[deck].cards),seed)
    bots=[mk(s,j,random.Random(seed*2+j)) for j,s in enumerate((la,lb))]; t=[0.0,0.0]; turns=[0,0]; long=[0.0,0.0]
    while st.winner is None and st.turn<140:
        w=C.to_move(st)[0]; b,sees=bots[w]; t0=time.process_time(); SEES[0]=sees; m=b.move(st); SEES[0]=False; d=time.process_time()-t0
        t[w]+=d; long[w]=max(long[w],d); turns[w]+=1; C.do(st,m)
    return x,(.5 if st.winner is None else float(st.winner==mine)),st.turn,t,turns,long
def pct(w,n): p=w/n; return f'{100*p:.0f}% of {n} (+-{100*1.96*math.sqrt(max(.05,p*(1-p))/n):.0f})'
if __name__=='__main__':
    la,lb,n,k=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); base=int(sys.argv[5]) if len(sys.argv)>5 else 9000
    jobs=[j for s in range(n) for j in ((2*s,NAMES[s%len(NAMES)],base+s,la,lb,0),(2*s+1,NAMES[s%len(NAMES)],base+s,lb,la,1))]
    won=[0,0]; by=collections.defaultdict(lambda:[0,0]); t0=time.time(); cpu=[0,0]; tn=0; mx=[0,0]
    with Pool(k) as pool:
        for x,r,turn,t,turns,long in pool.imap_unordered(match,jobs):
            me=x[5]; won[0]+=r; won[1]+=1; by[x[1]][0]+=r; by[x[1]][1]+=1; tn+=turn
            for j in (0,1): cpu[j]+=t[me^j]; mx[j]=max(mx[j],long[me^j])
            if won[1]%50==0 or won[1]==len(jobs): print(la,'v',lb,pct(*won),f'{time.time()-t0:.0f} s, {tn/won[1]:.0f} turns; cpu a turn {2*cpu[0]/tn:.2f} v {2*cpu[1]/tn:.2f} s, longest {mx[0]:.1f} v {mx[1]:.1f} |','; '.join(f'{d} {100*a/m:.0f}/{m}' for d,(a,m) in sorted(by.items())),flush=True)
