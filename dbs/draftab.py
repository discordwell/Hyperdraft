"""Do these ratings draft better decks? Seats 0,2 draft and build with NEW, 1,3 with OLD; they play each other. draftab.py NEW OLD a:b level procs [tasteNew tasteOld]"""
import sys,json,math; sys.path.insert(0,'.'); sys.path.insert(0,'scripts/cube')
from multiprocessing import Pool
import play as P
from src.ai.draft import drafter as F
from src.engine import draft_run as R
from src.cards.cube import CUBE,colour_of
OLD=dict(F.RATINGS); SET=[json.load(open(x)) if x!='-' else OLD for x in sys.argv[1:3]]
TASTE=[float(x) for x in sys.argv[6:8]] or [.35,.35]
def one(seed):
    f=seed%2; seats=[F.Drafter(f"{seed} {k}",TASTE[(k+f)%2],SET[(k+f)%2]) for k in range(4)]
    for k,z in enumerate(seats): z.k=(k+f)%2
    t=R.Pod(R.deal_packs(seed,CUBE,colour_of,R.SIZE),seats[1:],R.TAKE)
    while not t.done:
        got=seats[0].choose(t.pack,R.TAKE,t.part,t.number); t.pick(got)
        for x in got: seats[0].take(x)
    D=[]
    for s in seats: D.append(F.best_deck(s.pool,eye=s.eye))
    out=[]
    for i in range(4):
        for j in range(4):
            if seats[i].k==0 and seats[j].k==1:
                for c in (0,1):
                    ls=(F.whole(*D[i][:2]),F.whole(*D[j][:2])); m=P.match(ls if c==0 else ls[::-1],seed*100+i*10+j,(sys.argv[4],)*2)
                    out.append((int(m['won']==c),''.join(D[i][1]),''.join(D[j][1])))
    return out
if __name__=='__main__':
    a,b=map(int,sys.argv[3].split(':')); w=n=0; import collections; C=[collections.Counter(),collections.Counter()]
    with Pool(int(sys.argv[5])) as p:
        for r in p.imap_unordered(one,range(a,b)):
            for x,i,j in r: w+=x;n+=1;C[0][i]+=1;C[1][j]+=1
    print('new ratings beat old',round(100*w/n,1),'+-',round(100/math.sqrt(n),1),n,C)
