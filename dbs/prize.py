"""what a card in the first hand does: surely.py N level procs"""
import sys,math; sys.path.insert(0,'.'); sys.path.insert(0,'scripts/cube')
from multiprocessing import Pool
import play as P
from src.cards.cube.decks import listed
T=[("WU",None),("WU","Control Magic"),("WU","Soul Warden"),("WU","Curiosity"),("WU","Island"),("WR",None),("WR","Flametongue Kavu"),("WR","Glorybringer"),("WR","Impact Tremors"),("BR",None),("BR","Burst Lightning"),("BR","Grave Titan"),("BR","Bone Splinters")]
def one(j):
    k,seed=j; d,c=T[k]; foe=("WG","UB","UG","RG")[seed%4]; ch=seed//4%2; s=c
    ls=(listed(d),listed(foe)); m=P.match(ls if ch==0 else ls[::-1],seed,(sys.argv[2],)*2,prizes=(s,None) if ch==0 else (None,s))
    assert not c or c in m['drew'][ch]
    return k,int(m['won']==ch)
if __name__=='__main__':
    n=int(sys.argv[1]); w=[0]*len(T)
    with Pool(int(sys.argv[3])) as p:
        for k,x in p.imap_unordered(one,[(k,s) for s in range(n) for k in range(len(T))],chunksize=8): w[k]+=x
    for t,x in zip(T,w): print(t,round(100*x/n,1),'+-',round(100/math.sqrt(n),1))
