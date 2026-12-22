"""duel.py <procs> <seconds> <mind A json> <mind B json> [seed]: A against B, every deal played with seats and decks swapped"""
import sys,json,time,itertools; sys.path.insert(0,'/tmp')
from multiprocessing import Process,Queue
import y3
from src.cards.yugioh.core_decks import DECKS
D=list(DECKS); procs,secs=int(sys.argv[1]),float(sys.argv[2]); A,B=json.loads(sys.argv[3]),json.loads(sys.argv[4]); s0=int(sys.argv[5]) if len(sys.argv)>5 else 0
def work(p,q,end):
    i=0; pairs=list(itertools.combinations(D,2))
    while time.time()<end:
        a,b=pairs[(i+p*3)%10]; g=s0+p*10000+i+91000; w=[]; t=time.time()
        for x,y in ((A,B),(B,A)):
            o,*_=y3.game((a,b,g,x,y,[])); w.append(.5 if o is None else float((o==0)==(x is A)))
        q.put((sum(w)/2,time.time()-t)); i+=1
    q.put(None)
q=Queue(); end=time.time()+secs; ps=[Process(target=work,args=(p,q,end)) for p in range(procs)]
[p.start() for p in ps]; left=procs; r=[]
while left:
    x=q.get()
    if x is None: left-=1
    else: r.append(x)
n=len(r); m=sum(x[0] for x in r)/n; sd=(sum((x[0]-m)**2 for x in r)/max(1,n-1)/n)**.5
print('A',A,'B',B,'pairs',n,'A wins %.3f +-%.3f'%(m,sd),'s/match %.1f'%(sum(x[1] for x in r)/n/2))
