"""Depths: A against B, the same deck on both sides, every deal from both seats.   dn.py A B DEALS PROCS [SEED] [DECK,DECK]
A, B: hard | regular | hard:beam=8,ends=12,worlds=3,steps=10,lines=6,tries=90,ahead=3,sees=1   (sees: cheats; lab tree only)"""
import sys,os,time,random,math,collections; sys.path.insert(0,os.getcwd()); sys.path.insert(0,'/tmp/sdepths')
from multiprocessing import Pool
from src.engine import depths_core as C
from src.ai.depths import think as T, bot as B
from src.cards.depths.fleets import FLEETS
NAMES=list(FLEETS)
NETS={}
def mk(spec,seat,rng):
    name,_,more=spec.partition(':'); kw=dict(x.split('=') for x in more.split(',') if x); sees=kw.pop('net','')
    if sees and sees not in NETS:
        import net; NETS[sees]=net.Net(f'/tmp/sdepths/net_{sees}.json')
    return T.Thinker(seat,B.LEVELS[name].effort._replace(**{k:int(v) for k,v in kw.items()}),rng),sees
def match(x):
    i,decks,seed,la,lb,mine=x; sea=C.new_sea((FLEETS[decks[0]],FLEETS[decks[1]]),seed); S=T.LEAF
    bots=[mk(s,j,random.Random(seed*2+j)) for j,s in enumerate((la,lb))]; t=[0.0,0.0]; plan=[[],[]]; n=0
    while sea.winner is None and sea.turn<100 and n<1500:
        w=C.to_move(sea); b,sees=bots[w]; t0=time.process_time(); S[0]=NETS.get(sees); n+=1
        if sea.shot is not None: plan[w]=[]; m=b.answer(sea)
        else:
            if not plan[w] or plan[w][0] not in C.moves(sea): plan[w]=b.turn(sea)
            m=plan[w].pop(0)
            if m.kind in B.LEARNS: plan[w]=[]
        S[0]=None; t[w]+=time.process_time()-t0; C.do(sea,m)
    return x,(.5 if sea.winner is None else float(sea.winner==mine)),sea.turn,t
def pct(w,n): p=w/n; return f'{100*p:.0f}% of {n} (+-{100*1.96*math.sqrt(max(.05,p*(1-p))/n):.0f})'
if __name__=='__main__':
    la,lb,n,k=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); base=int(sys.argv[5]) if len(sys.argv)>5 else 9000
    names=sys.argv[6].split(',') if len(sys.argv)>6 else NAMES
    jobs=[j for s in range(n) for d in [(names[s%len(names)],)*2] for j in ((2*s,d,base+s,la,lb,0),(2*s+1,d,base+s,lb,la,1))]
    won=[0,0]; by=collections.defaultdict(lambda:[0,0]); t0=time.time(); cpu=[0,0]; tn=0
    with Pool(k) as pool:
        for x,r,turn,t in pool.imap_unordered(match,jobs):
            me=x[5]; won[0]+=r; won[1]+=1; by[x[1][0]][0]+=r; by[x[1][0]][1]+=1; tn+=turn
            for j in (0,1): cpu[j]+=t[me^j]
            if won[1]%20==0 or won[1]==len(jobs): print(la,'v',lb,pct(*won),f'{time.time()-t0:.0f} s, {tn/won[1]:.0f} turns; cpu a turn {2*cpu[0]/tn:.2f} v {2*cpu[1]/tn:.2f} s |','; '.join(f'{d} {100*a/m:.0f}/{m}' for d,(a,m) in sorted(by.items())),flush=True)
