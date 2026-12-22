"""whole runs of four equal drafters, with prizes or without: snow.py a:b level procs"""
import sys,random,collections,math; sys.path.insert(0,'.'); sys.path.insert(0,'scripts/cube')
from multiprocessing import Pool
import play as P
from src.ai.draft.drafter import HARD,CARDS,COLOURS,whole
def one(j):
    seed,on=j; D=P.drafted(seed,14,2); prize=[None]*4; won=[0]*4; met=set(); rng=random.Random(seed); out=[]
    for rnd in range(3):
        order=sorted(range(4),key=lambda k:(-won[k],k)); a=order[0]
        b=min((k for k in order[1:] if frozenset((a,k)) not in met),key=lambda k:(abs(won[k]-won[a]),k)); c,d=[k for k in range(4) if k not in (a,b)]
        res=[]
        for x,y in ((a,b),(c,d)):
            met.add(frozenset((x,y)))
            if rng.random()<.5: x,y=y,x
            m=P.match((whole(*D[x][:2]),whole(*D[y][:2])),seed*100+rnd*10+x,(sys.argv[2],)*2,prizes=(prize[x],prize[y]) if on else (None,None))
            w,l=(x,y) if m['won']==0 else (y,x); res.append((w,l)); out.append((rnd,won[w]-won[l],(prize[w] is not None)-(prize[l] is not None)))
        for w,l in res:
            won[w]+=1; two=set(D[w][1]); fit=[n for n in D[l][0] if set(COLOURS[n])<=two]
            if fit: prize[w]=max(fit,key=HARD.at_once)
    return on,sorted(won,reverse=True),out
if __name__=='__main__':
    a,b=map(int,sys.argv[1].split(':')); T={0:collections.Counter(),1:collections.Counter()}; R={0:collections.defaultdict(list),1:collections.defaultdict(list)}
    with Pool(int(sys.argv[3])) as p:
        for on,w,o in p.imap_unordered(one,[(s,k) for s in range(a,b) for k in (0,1)]):
            T[on][tuple(w)]+=1
            for rnd,lead,pz in o:
                if pz: R[on][rnd,'prize against none'].append(pz>0)
                if lead: R[on][rnd,'more wins against fewer'].append(lead>0)
    for on in (0,1): print('prizes' if on else 'no prizes',dict(T[on]),{k:(round(100*sum(v)/len(v)),len(v)) for k,v in R[on].items()})
