"""what a card in the first hand does: surely.py N level procs"""
import sys,math; sys.path.insert(0,'.'); sys.path.insert(0,'scripts/cube')
from multiprocessing import Pool
import play as P
from src.cards.cube.decks import listed
T=[("WU",None),("WU","Reflector Mage"),("WU","Cloudblazer"),("WU","Pestermite"),("WR",None),("WR","Legion Warboss"),("WR","Figure of Destiny"),("WR","Goblin Bushwhacker"),("BR",None),("BR","Flametongue Kavu"),("BR","Judith, the Scourge Diva"),("BR","Mogg Fanatic")]
def one(j):
    k,seed=j; d,c=T[k]; foe=("WG","UB","UG","RG")[seed%4]; ch=seed//4%2; s=(c,) if c else ()
    ls=(listed(d),listed(foe)); m=P.match(ls if ch==0 else ls[::-1],seed,(sys.argv[2],)*2,sure=(s,()) if ch==0 else ((),s))
    assert not c or c in m['drew'][ch]
    return k,int(m['won']==ch)
if __name__=='__main__':
    n=int(sys.argv[1]); w=[0]*len(T)
    with Pool(int(sys.argv[3])) as p:
        for k,x in p.imap_unordered(one,[(k,s) for s in range(n) for k in range(len(T))],chunksize=8): w[k]+=x
    for t,x in zip(T,w): print(t,round(100*x/n,1),'+-',round(100/math.sqrt(n),1))
