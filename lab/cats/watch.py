"""A match, move by move, as a person would tell it. watch.py deckA deckB levelA levelB seed"""
import sys,contextlib,io,random
sys.path.insert(0,'~/wt/cats')
with contextlib.redirect_stdout(io.StringIO()):
    from src.engine import cat_house as E
    from src.cards.cats.house import DECKS
    from src.ai.cat_house import bot as B
names=list(DECKS);a,b,la,lb,seed=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3],sys.argv[4],int(sys.argv[5])
A,Bk=DECKS[names[a]],DECKS[names[b]]
h=E.deal(((A.head,A.cats),(Bk.head,Bk.cats)),seed);h.events=[]
lv=[la,lb];rng=[random.Random(seed*2+1),random.Random(seed*2+2)]
nm=lambda c:h.cats[c].name.replace('The ','')
def tag(c): x=h.cats[c]; return f"{nm(c)}({x.number}{x.breed[1] if x.breed[0]=='s' else x.breed[0]})"
print(names[a],la,'v',names[b],lb)
last=0
while h.phase!=E.OVER:
    s=E.to_move(h)
    if h.phase==E.LEAD and h.round!=last:
        last=h.round
        print(f"\n--- round {h.round}: score {E.score(h,0)}:{E.score(h,1)}  better {E.better(h,0)}:{E.better(h,1)}")
        for k in (0,1): print('   ',k,'|'.join(' '.join(nm(c).split()[-1] for c in h.lie[k][p]) or '-' for p in range(3)),' hand:',' '.join(tag(c) for c in h.hand[k]))
    L=E.legal(h);note=''
    if len(L)==1:m=L[0]
    elif lv[s]=='regular': m=B.one_trick_ahead(h,s,rng[s])
    else:
        f=B.search(h,s,600,rng[s]);top=sorted(f.items(),key=lambda kv:-kv[1][0])[:4];m=top[0][0]
        def lab(x): return 'pass' if x==E.PASS else (nm(x>>2).split()[-1]+':'+E.PLACES[x&3][0] if h.phase!=E.PLACE else E.PLACES[x])
        note='   ['+', '.join(f"{lab(k)} {v[0]} {v[1]/v[0]:.2f}" for k,v in top)+']'
    ph=h.phase;h.events.clear();E.play(h,m)
    for e in h.events:
        k=e['kind']
        if k=='leads':print(f"  {s} leads {tag(e['cat'])} for the {E.PLACES[e['place']]}{' (unseen)' if e['unseen'] else ''}{note}")
        elif k=='fight':print(f"  {s} answers {tag(e['answer'])}: {e['numbers'][0]} v {e['numbers'][1]}{' low wins' if e['low'] else ''} -> {e['winner']} ({e['why']}){note}")
        elif k in('lies',):pass
        else:print('     ',k,{q:(nm(v) if q=='cat' and v is not None else v) for q,v in e.items() if q!='kind'},note if ph in(E.PLACE,E.CHOOSE) else '')
print('\nFINAL',E.score(h,0),E.score(h,1),E.points(h,0),E.points(h,1))
