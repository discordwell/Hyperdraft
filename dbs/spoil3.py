"""What a card won is worth: after A beats B, A takes the best card of B's deck; then A meets C with it and without it, same deal, from both chairs."""
import sys,json; sys.path.insert(0,'.'); sys.path.insert(0,'scripts/cube')
from multiprocessing import Pool
import play as P
from src.ai.draft.drafter import Drafter,best_deck,whole
from src.engine import draft_run as R
from src.cards.cube import CUBE,colour_of
LV=sys.argv[4] if len(sys.argv)>4 else 'hard:plays=0'
def one(seed):
    seats=[Drafter(f"{seed} {k}") for k in range(4)]
    t=R.Pod(R.deal_packs(seed,CUBE,colour_of,R.SIZE),seats[1:],R.TAKE)
    while not t.done:
        got=seats[0].choose(t.pack,R.TAKE,t.part,t.number); t.pick(got)
        for x in got: seats[0].take(x)
    pool=[list(s.pool) for s in seats]; out=[]
    for a,b,c,d in ((0,1,2,3),(2,3,0,1),(1,2,3,0),(3,0,1,2)):
        da,db=best_deck(pool[a]),best_deck(pool[b])
        m=P.match((whole(*da[:2]),whole(*db[:2])),seed*100+a,(LV,LV))
        w,l=(a,b) if m['won']==0 else (b,a)
        dw,dl=(da,db) if w==a else (db,da)
        one=max(dl[0],key=lambda x:best_deck(pool[w]+[x])[2]); new=best_deck(pool[w]+[one])
        two=max(dl[0],key=lambda x:best_deck(pool[w]+[one,x])[2]); new2=best_deck(pool[w]+[one,two])
        for foe in (c,d):
            df=best_deck(pool[foe]); r=[]
            for deck,won in ((dw,()),(new,()),(new,(one,)),(new2,(one,two))):
                won=[x for x in won if x in deck[0]]
                for chair in (0,1):
                    ls=[whole(*deck[:2]),whole(*df[:2])]
                    x=P.match(tuple(ls if chair==0 else ls[::-1]),seed*1000+a*10+foe+500*chair,(LV,LV),sure=((won,()) if chair==0 else ((),won))); r.append(int(x['won']==chair))
            out.append({'seed':seed,'card':one,'in':one in new[0],'worth':[round(z[2],1) for z in (dw,new,new2,df)],'won':r})
    return out
if __name__=='__main__':
    with Pool(int(sys.argv[3])) as p, open(sys.argv[2],'a') as f:
        a,b=map(int,sys.argv[1].split(':'))
        for r in p.imap_unordered(one,range(a,b)):
            for x in r: f.write(json.dumps(x)+'\n')
            f.flush()
