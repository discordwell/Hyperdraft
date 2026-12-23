"""two.py DECK FILE... : a deck's swaps, split by the four creature decks and the others"""
import sys,collections; sys.path.insert(0,'/tmp/mtgb'); from fit import load
D=sys.argv[1]; S=collections.defaultdict(lambda:[0,0]); names=set(); G=('Red','Golg','Green','Simic')
R=[r for r in load(sys.argv[2:]) if r['win'] is not None and D in (r['a'],r['b'])]
for r in R:
    i=0 if r['a']==D else 1; o=(r['a'],r['b'])[1-i]; names|=set(r['on'][i])
for r in R:
    i=0 if r['a']==D else 1; o=(r['a'],r['b'])[1-i]; g='creature decks' if o in G else 'others'
    for s in names|{'all'}:
        k=(s,'with' if s in r['on'][i] or s=='all' else 'without',g); S[k][0]+=r['win']==i; S[k][1]+=1
for s in sorted(names|{'all'}): print(s,'  '.join(f"{w} {g} {S[s,w,g][0]}/{S[s,w,g][1]} = {100*S[s,w,g][0]/max(1,S[s,w,g][1]):.0f}" for g in ('creature decks','others') for w in ('with','without') if S[s,w,g][1]))
