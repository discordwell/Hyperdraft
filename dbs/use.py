import json,sys,collections; sys.path.insert(0,'.')
from src.cards.cube import CUBE
lv=sys.argv[1]; main=collections.Counter(); drew=collections.Counter(); cast=collections.Counter(); pods=set(); seen=set(); won=collections.Counter()
for f in sys.argv[2:]:
    for l in open(f):
        m=json.loads(l)
        for s in (0,1):
            if lv!='all' and not m['levels'][s].startswith(lv): continue
            key=(m['pod'],tuple(sorted(m['decks'][s])))
            if key not in seen:
                seen.add(key); main.update(m['decks'][s])
            c={x[0] for x in m['cast'][s]}
            for n in m['drew'][s]:
                if n in CUBE: drew[n]+=1; cast[n]+=n in c; won[n]+=m['won']==s
pods={k[0] for k in seen}; print(lv,'decks',len(seen),'pods',len(pods))
D=len(seen)/len(pods)
r=sorted(CUBE,key=lambda n:main[n]); # a card is dealt in 168/240 of the pods; share of dealt pods x seats of this level that play it
print('never in a deck',[n for n in r if not main[n]])
print('seldom',[(n,round(100*main[n]/(len(pods)*.7*D/4))) for n in r if 0<main[n]][:25])
print('share played of all cards median',sorted(round(100*main[n]/(len(pods)*.7*D/4)) for n in CUBE)[120])
q=sorted((n for n in CUBE if drew[n]>=20),key=lambda n:cast[n]/drew[n]); print('drawn, seldom cast',[(n,round(100*cast[n]/drew[n]),drew[n]) for n in q[:22]]); print('drawn, nearly always cast',[(n,round(100*cast[n]/drew[n])) for n in q[-14:]])
