"""cards.py <procs> <seconds>: pairing table, and for each deck how often it wins when a card was drawn / was played"""
import sys,time,itertools,collections,random; sys.path.insert(0,'/tmp')
from multiprocessing import Process,Queue
import y3
from src.engine import yugioh_core as Y
from src.cards.yugioh.core_decks import DECKS
D=list(DECKS); procs,secs=int(sys.argv[1]),float(sys.argv[2]); M=__import__("json").loads(sys.argv[3])
def game(a,b,g):
    ps=[y3.mk(M,g*2+1),y3.mk(M,g*2+2)]
    d=Y.new_duel(((DECKS[a].main,DECKS[a].extra),(DECKS[b].main,DECKS[b].extra)),g); d.silent=frozenset((0,1))
    had=[set(),set()]; used=[set(),set()]
    while d.over is None and d.turn<120:
        for s in (0,1): had[s].update(d.name[c] for c in d.hand[s])
        s=d.ask.seat; m=ps[s](d)
        if m[0] in('play','summon','answer','use','flip') and m[1] in d.name: used[s].add(d.name[m[1]])
        Y.take(d,m)
    return (d.over[0] if d.over else None),had,used,d.turn
def work(p,q,end):
    i=0; pairs=list(itertools.combinations(D,2))
    while time.time()<end:
        a,b=pairs[(i+p*3)%10]
        if ((i//10)+p)%2: a,b=b,a
        q.put((a,b)+game(a,b,p*10000+i+55000)); i+=1
    q.put(None)
q=Queue(); end=time.time()+secs; ps=[Process(target=work,args=(p,q,end)) for p in range(procs)]
[p.start() for p in ps]; left=procs; rows=[]
while left:
    r=q.get()
    if r is None: left-=1
    else: rows.append(r)
W=collections.Counter(); N=collections.Counter(); H=collections.defaultdict(lambda:[0,0,0,0])
for a,b,o,had,used,t in rows:
    x=.5 if o is None else float(o==0); W[a,b]+=x; W[b,a]+=1-x; N[a,b]+=1; N[b,a]+=1
    for s,k in ((0,a),(1,b)):
        w=x if s==0 else 1-x
        for n in had[s]: h=H[k,n]; h[0]+=1; h[1]+=w
        for n in used[s]: h=H[k,n]; h[2]+=1; h[3]+=w
print(len(rows),'matches, turns %.1f'%(sum(r[5] for r in rows)/len(rows)),'first %.2f'%(sum(.5 if r[2] is None else r[2]==0 for r in rows)/len(rows)))
for a in D: print('%8s'%a,' '.join('%5s'%('-' if a==b else '%.2f'%(W[a,b]/max(1,N[a,b]))) for b in D),' mean %.2f'%(sum(W[a,b] for b in D)/max(1,sum(N[a,b] for b in D))),sum(N[a,b] for b in D))
for k in D:
    print(k,'; '.join('%s %.2f(%d) used %.0f%%'%(n,h[1]/h[0],h[0],100*h[2]/h[0]) for (kk,n),h in sorted(H.items(),key=lambda e:-e[1][1]/max(1,e[1][0])) if kk==k and h[0]>5))
