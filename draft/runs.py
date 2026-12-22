"""Whole runs of four bots: three rounds, winners meet winners. mode: none, copy (the winner takes a card of the beaten deck), ante (the loser loses it)."""
import sys,json,collections
sys.path.insert(0,'~/wt/draft'); sys.path.insert(0,'~/wt/draft/scripts/cube')
from multiprocessing import Pool
import play as P
from src.ai.draft.drafter import Drafter,best_deck,whole
from src.engine import draft_run as R
from src.cards.cube import CUBE,colour_of
LV='hard:replies=0'
def one(job):
    seed,mode=job
    seats=[Drafter(f"{seed} {k}") for k in range(4)]
    t=R.Pod(R.deal_packs(seed,CUBE,colour_of,R.SIZE),seats[1:],R.TAKE)
    while not t.done:
        got=seats[0].choose(t.pack,R.TAKE,t.part,t.number); t.pick(got)
        for x in got: seats[0].take(x)
    pool=[list(s.pool) for s in seats]; won=[0]*4; met=set(); out=[]; spoils=[]
    for rnd in range(3):
        if rnd==0: games=[(0,1),(2,3)]
        else:
            order=sorted(range(4),key=lambda s:-won[s]); games=[]; free=list(order)
            while free:
                a=free.pop(0); b=next(x for x in free if frozenset((a,x)) not in met) if any(frozenset((a,x)) not in met for x in free) else free[0]
                free.remove(b); games.append((a,b))
        for a,b in games:
            met.add(frozenset((a,b)))
            da,db=best_deck(pool[a]),best_deck(pool[b])
            if (seed+a+b)%2: a,b,da,db=b,a,db,da
            m=P.match((whole(*da[:2]),whole(*db[:2])),seed*100+rnd*10+a,(LV,LV))
            w=a if m['won']==0 else b; l=b if w==a else a
            out.append((rnd,w,l,won[w],won[l],round(da[2],1),round(db[2],1)))
            won[w]+=1
            if mode!='none':
                dw,dl=(da,db) if w==a else (db,da)
                c=max(dl[0],key=lambda x:best_deck(pool[w]+[x])[2]); new=best_deck(pool[w]+[c]); spoils.append((c,c in new[0],round(new[2]-dw[2],1)))
                pool[w].append(c)
                if mode=='ante': pool[l].remove(c)
    return {'mode':mode,'won':won,'games':out,'spoils':spoils}
if __name__=='__main__':
    mode,a,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
    with Pool(2) as p, open(f'/tmp/draft/runs_{mode}.jsonl','a') as f:
        for r in p.imap_unordered(one,[(s,mode) for s in range(a,b)]): f.write(json.dumps(r)+'\n'); f.flush()
