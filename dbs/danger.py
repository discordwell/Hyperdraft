"""for each deck: which of its cards win most when they come (against all decks), on time and late: danger.py LINES"""
import sys,json,collections; sys.path.insert(0,'.')
from src.cards.cube.decks import DECKS
R=[json.loads(l) for f in sys.argv[1:] for l in open(f)]
for me in DECKS:
    G=[(m,s,int(m['won']==s)) for m in R for s in (0,1) if m['pairs'][s]==me]
    c=collections.defaultdict(list); dr=collections.defaultdict(list)
    for m,s,w in G:
        for x in {x for x,_ in m['when'][s]}: c[x].append(w)
        for x in m['drew'][s]: dr[x].append(w)
    b=100*sum(w for *_,w in G)/len(G)
    t=sorted(((round(100*sum(v)/len(v)),x,len(v),round(100*sum(dr[x])/len(dr[x]))) for x,v in c.items() if len(v)>=len(G)*.12 and x in DECKS[me]),reverse=True)
    print(me,len(G),round(b),'TOP',[f"{x} {p}({n}) drawn {d}" for p,x,n,d in t[:6]],'LOW',[f"{x} {p}({n}) drawn {d}" for p,x,n,d in t[-5:]])
