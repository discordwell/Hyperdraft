"""quick player both sides: pairings, lengths, first fall; optional policy restrictions A:B"""
import sys,os; sys.path.insert(0,'/tmp/kin')
from sim import *
from src.ai.kindling import quick as Q
def match(d0,d1,seed,p0=None,p1=None,obs=None):
    st=C.new_state(BOOK,(DECKS[d0].cards,DECKS[d1].cards),seed); rng=random.Random(seed*7+1); first=None
    while st.winner is None and st.turn<100:
        w=C.to_move(st)[0]; m=(p1 if w else p0 or Q.pick)(st,rng) if (p1 if w else p0) else Q.pick(st,rng)
        if obs: obs(st,w,m)
        c=[s.candles for s in st.sides]; C.do(st,m)
        if first is None:
            for i in (0,1):
                if st.sides[i].candles<c[i]: first=i
    return st,first
def pairs(n,decks=None,out=True):
    ds=decks or list(DECKS); w=collections.defaultdict(lambda:[0,0]); T=[]; b=0; ff=[0,0]; N=0; ca=collections.Counter()
    for i in range(n):
        for x in ds:
            for y in ds:
                st,f=match(x,y,i*37+N); N+=1; T.append(st.turn); b+=st.winner==0; ca[st.cause if st.cause in('the deck was empty','nobody stood in front') else 'fell']+=1
                if f is not None and st.winner is not None: ff[0]+=st.winner!=f; ff[1]+=1
                if x!=y and st.winner is not None:
                    w[x,y][0]+=st.winner==0; w[x,y][1]+=1; w[y,x][0]+=st.winner==1; w[y,x][1]+=1
    T.sort()
    if out:
        print(f"n {N} turns {T[N//10]}-{T[N//2]}-{T[9*N//10]} begins {b/N:.2f} first loses {ff[0]/ff[1]:.2f} {dict(ca)}")
        for x in ds: print(f'{x:9}'+' '.join(f"{100*w[x,y][0]/w[x,y][1]:5.0f}" if x!=y else '    -' for y in ds)+f"  {100*sum(w[x,y][0] for y in ds if y!=x)/sum(w[x,y][1] for y in ds if y!=x):5.0f}")
    return w
if __name__=='__main__': pairs(int(sys.argv[1]))
