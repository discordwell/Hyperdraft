"""meas.py pairs|hvr <procs> <seconds> [mind json]: run from the worktree; prints a line per match, then the table"""
import sys,json,time,itertools,collections; sys.path.insert(0,'/tmp')
from multiprocessing import Process,Queue
import y3
from src.cards.yugioh.core_decks import DECKS
D=list(DECKS); what,procs,secs=sys.argv[1],int(sys.argv[2]),float(sys.argv[3])
M=json.loads(sys.argv[4]) if len(sys.argv)>4 else {"tries":120,"ahead":2}
H={"tries":1200,"ahead":2}; R={"tries":60,"ahead":2,"worlds":2}
def work(p,q,end):
    i=0; pairs=list(itertools.combinations(D,2))
    while time.time()<end:
        a,b=pairs[(i+p*3)%10]
        if ((i//10)+p)%2: a,b=b,a
        if what=='hvr': hard=(i+i//10+p)%2; m=[R,R]; m[hard]=H
        else: hard=0; m=[M,M]
        t=time.time(); o,turns,mv,cc=y3.game((a,b,p*10000+i+77000,m[0],m[1],[])); i+=1
        q.put((a,b,hard,o,turns,mv,dict(cc),time.time()-t))
    q.put(None)
q=Queue(); end=time.time()+secs; ps=[Process(target=work,args=(p,q,end)) for p in range(procs)]
[p.start() for p in ps]; left=procs; rows=[]
while left:
    r=q.get()
    if r is None: left-=1
    else: rows.append(r)
n=len(rows); print(what,n,'matches; turns %.1f, moves %.0f, first player %.2f, seconds a match %.1f'%(sum(r[4] for r in rows)/n,sum(r[5] for r in rows)/n,sum(.5 if r[3] is None else r[3]==0 for r in rows)/n,sum(r[7] for r in rows)/n))
c=collections.Counter()
for r in rows: c.update(r[6])
print({k:round(v/n,2) for k,v in c.items()})
if what=='hvr':
    w=[.5 if r[3] is None else float(r[3]==r[2]) for r in rows]; print('hard wins %.3f +-%.3f'%(sum(w)/n,(.25/n)**.5))
else:
    W=collections.Counter(); N=collections.Counter()
    for a,b,_,o,*_r in rows:
        x=.5 if o is None else float(o==0); W[a,b]+=x; W[b,a]+=1-x; N[a,b]+=1; N[b,a]+=1
    for a in D: print('%8s'%a,' '.join('%5s'%('-' if a==b else '%.2f'%(W[a,b]/max(1,N[a,b]))) for b in D),' mean %.2f'%(sum(W[a,b] for b in D)/max(1,sum(N[a,b] for b in D))),sum(N[a,b] for b in D))
