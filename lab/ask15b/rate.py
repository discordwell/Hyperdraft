"""rate.py game: turns of a match, and the cards the winner held most often, against the win rate of its deck"""
import json,glob,sys
from collections import defaultdict
g=sys.argv[1]; M=[m for f in glob.glob(f'~/lab/ask15b/data/best-{g}-*.json') for m in json.load(open(f)) if not f.endswith('-1.json')]
T=sorted((m['turn']+1)//2 for m in M); n=len(T); print(g,n,'matches; turns of each side: 10% 25% 50% 75% 90%',[T[int(n*q)] for q in (.1,.25,.5,.75,.9)], 'draws',sum(m['win'] in(None,'None','draw') for m in M))
W=defaultdict(lambda:[0,0]); D=defaultdict(lambda:[0,0]); first=[0,0]
def won(m,i): return m['win']==m['seats'][i]
for m in M:
    for i,d in enumerate((m['a'],m['b'])): D[d][0]+=won(m,i); D[d][1]+=1
for m in M:
    for i,d in enumerate((m['a'],m['b'])):
        r=D[d][0]/D[d][1]
        for c in m['held'][i]: W[c][0]+=won(m,i)-r; W[c][1]+=1
print('decks',{d:f"{100*a/b:.0f}% of {b}" for d,(a,b) in sorted(D.items(),key=lambda x:-x[1][0]/x[1][1])})
R=sorted(((100*a/b,b,c) for c,(a,b) in W.items() if b>=25),reverse=True)
print('best',[(c,f'{x:+.0f}',b,f'{x/(50/b**.5):.1f}s') for x,b,c in R[:14]]); print('worst',[(c,f'{x:+.0f}',b) for x,b,c in R[-8:]])
