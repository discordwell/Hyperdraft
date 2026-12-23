"""look.py A B N LEVEL: who fells whom, when the large ones come, for A against B."""
import sys, os, random, json, collections
from multiprocessing import Pool
sys.path.insert(0,'$LEAD/reports/even'); import kindling as K; from kindling import C
A,B,N,LV=sys.argv[1],sys.argv[2],int(sys.argv[3]),sys.argv[4]; PK=json.load(open(os.environ['PICKF'])); LIST={d:{c:n+PK['decks'].get(d,{}).get(c,0) for c,n in {**{c:0 for c in PK['decks'].get(d,{})},**x}.items()} for d,x in K.DECKS.items()}
def one(seed):
    first=seed%2; order=(first,1-first); decks=(A,B)
    st=C.new_state(K.book(PK['numbers']),tuple([c for c,n in LIST[decks[s]].items() for _ in range(n)] for s in order),seed); ms=[K.mind(LV,i,seed*2+1+i)[0] for i in (0,1)]
    big={0:{},1:{}}; lost=[collections.Counter(),collections.Counter()]; by=[collections.Counter(),collections.Counter()]; t6=None; track=[]
    drew=[{c.id for _,c in s.hand} for s in st.sides]
    while st.winner is None and st.turn<140:
        i=C.to_move(st)[0]; m=ms[i](st); before=[{b.id:b.form for b in s.beings()} for s in st.sides]; cs=[s.candles for s in st.sides]; front=st.sides[st.active].front; act=st.active; T=st.turn
        C.do(st,m)
        for j in (0,1):
            now={b.id:b.form for b in st.sides[j].beings()}
            for f in now.values():
                if f.size>1: big[j].setdefault(f.size,(T+1)//2)
            if st.sides[j].candles<cs[j]:
                gone=[f for k,f in before[j].items() if k not in now]
                w=gone[0].id if gone else ('deck' if m.kind in('attack','end') and st.sides[j].candles<cs[j] and not st.sides[j].deck else 'nobody')
                lost[j][w]+=cs[j]-st.sides[j].candles; by[j][(front.form.id if front and act!=j else 'own turn') if m.kind=='attack' else m.kind+':'+(next((c.id for k,c in [] ),'') )]+=cs[j]-st.sides[j].candles
        for j in (0,1): drew[j]|={c.id for _,c in st.sides[j].hand}
    s=lambda k:order[k]
    return dict(w=None if st.winner is None else order[st.winner],turn=(st.turn+1)//2,big={s(j):big[j] for j in (0,1)},lost={s(j):dict(lost[j]) for j in (0,1)},by={s(j):dict(by[j]) for j in (0,1)},drew={s(j):sorted(drew[j]) for j in (0,1)},left=[st.sides[order.index(z)].candles for z in (0,1)])
if __name__=='__main__':
    with Pool(int(os.environ.get('PROCS','2'))) as p: rs=p.map(one,range(9000,9000+N),chunksize=2)
    n=len(rs); print(f'{A} v {B}: {A} wins {100*sum(r["w"]==0 for r in rs)/n:.0f} of {n}; own turns {sum(r["turn"] for r in rs)/n:.1f}')
    for lo,hi in ((0,5),(6,7),(8,9),(10,99)):
        x=[r for r in rs if lo<=r['turn']<=hi]
        if x: print(f'  ends in turn {lo}-{hi}: {len(x)}, {A} wins {100*sum(r["w"]==0 for r in x)/len(x):.0f}')
    for z,d in ((0,A),(1,B)):
        for size in (2,3):
            x=[r['big'][z].get(size) for r in rs]; y=[v for v in x if v]; print(f'  {d}: first size {size} in {100*len(y)/n:.0f} of 100, turn {sum(y)/max(1,len(y)):.1f}')
        L=collections.Counter(); Y=collections.Counter()
        for r in rs: L.update(r['lost'][z]); Y.update(r['by'][z])
        print(f'  {d} loses candles with:',', '.join(f'{k} {v/n:.2f}' for k,v in L.most_common(9))); print('    taken by:',', '.join(f'{k} {v/n:.2f}' for k,v in Y.most_common(12)))
    f=[r for r in rs if r['big'][0].get(3) or r['big'][1].get(3)]; a=[r for r in f if r['big'][0].get(3,99)<r['big'][1].get(3,99)]; b=[r for r in f if r['big'][0].get(3,99)>r['big'][1].get(3,99)]
    print(f'  {A} vast first in {len(a)}: wins {100*sum(r["w"]==0 for r in a)/max(1,len(a)):.0f}; {B} vast first in {len(b)}: {A} wins {100*sum(r["w"]==0 for r in b)/max(1,len(b)):.0f}')
