"""facts for the deck pages: facts.py LINES... -> for each deck: hands by lands and cheap creatures, turn of the first creature, answers kept"""
import sys,json,collections; sys.path.insert(0,'.')
from src.engine.draft_core import CARDS
from src.cards.cube.decks import DECKS
B={'Plains','Island','Swamp','Mountain','Forest'}
R=[json.loads(l) for f in sys.argv[1:] for l in open(f)]
def pc(v): return f"{round(100*sum(v)/len(v))}({len(v)})" if len(v)>14 else '-'
for me in DECKS:
    G=[(m,s,int(m['won']==s)) for m in R for s in (0,1) if m['pairs'][s]==me and m['pairs'][1-s]!=me]
    by=collections.defaultdict(list)
    for m,s,w in G:
        h=m['first'][s]
        if len(h)!=7: continue
        L=sum(c in B for c in h); e=sum(1 for c in h if c not in B and CARDS[c].mv<=2); cr=sum(1 for c in h if c not in B and CARDS[c].mv<=2 and CARDS[c].creature)
        big=sum(1 for c in h if c not in B and CARDS[c].mv>=5)
        by[f'{L}L cheap{min(e,3)}'].append(w); by[f'big{min(big,3)}'].append(w); by[f'cheapcr{min(cr,3)}'].append(w)
    print(me,pc([w for *_,w in G]),{k:pc(v) for k,v in sorted(by.items()) if len(v)>14})
    pairs=collections.defaultdict(list)
    for m,s,w in G:
        c=sorted({c for c,t in m['when'][s] if (t+1)//2<=5})
        for i,a in enumerate(c):
            for b in c[i+1:]: pairs[a,b].append(w)
    n=max(14,len(G)//40)
    print('   together by turn 5:',[(a,b,pc(v)) for (a,b),v in sorted(pairs.items(),key=lambda e:-sum(e[1])/len(e[1])) if len(v)>=n][:7])
