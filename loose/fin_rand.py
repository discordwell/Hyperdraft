import sys,random
sys.path.insert(0,'~/wt/finance')
from src.engine import finance_core as C
from src.cards.finance import floor as F
names=list(F.DECKS)
def ids(f):
    out=[]
    for s in f.seats:
        out+=[i for i,_ in s.hand+s.library+s.discard]+[p.id for p in s.floor+s.fixtures+s.hidden]+[i for p in s.floor for i,_,_ in p.gear]
    if f.ask: out+=[i for i,_ in f.ask.options]
    return out
bad=0
for s in range(600):
    r=random.Random(s); f=C.new_floor(s,(F.deck(names[s%6]),F.deck(names[(s//6)%6])))
    f.log=[]
    while f.winner is None:
        m=r.choice([m for m,_ in C.legal(f)]); before=f.copy(); assert C.apply(f,m) is None
        x=[i for i in ids(f) if not i.startswith('t')]
        if len(x)!=len(set(ids(f)))-len({i for i in ids(f) if i.startswith('t')}) or len(x)!=60 or len(ids(f))!=len(set(ids(f))):
            print(s,m,f.log[:4],len(x)); bad+=1; break
print('bad',bad)
