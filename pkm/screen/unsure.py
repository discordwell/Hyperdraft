import sys,random; sys.path.insert(0,'~/wt/pokemon')
from src.table.game import Setup; from src.table.match import Match, UNSURE
from collections import Counter
def walk(b,path=''):
    if b==UNSURE: yield path; return
    if isinstance(b,dict):
        for k,v in b.items(): yield from walk(v,f'{path}.{k}')
    elif isinstance(b,list):
        for i,v in enumerate(b): yield from walk(v,f'{path}[]')
import re
seen=Counter(); ex={}
rng=random.Random(1)
from src.cards.pokemon.printed.decks import DECKS
D=list(DECKS)
for seed in range(10):
    m=Match('m',Setup('pokemon',(D[seed%6],D[(seed*5+1)%6]),0,'regular',seed))
    for _ in range(160):
        if m.ended: break
        if m.bot_to_move: m.foe_step(); continue
        L=[a for a in m.legal() if not a.disabled_reason]
        for a in L:
            if a.kind=='attack':
                p=m.preview(a.id)
                if not p['ok']: print('NOT OK',a.label,p); continue
                b=p['board']
                for q in walk(b):
                    q=re.sub(r'\.cards\.[a-z]\d+','.cards.X',q); seen[q]+=1; ex.setdefault(q,(seed,a.label))
        a=min(L,key=lambda m:(m.kind not in('bench','opening','opening_bench','energy','evolve'),m.kind=='end',rng.random())); m.act(a.id)
for q,n in seen.most_common(40): print(n,q,ex[q])
