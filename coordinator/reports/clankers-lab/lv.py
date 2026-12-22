"""python lv.py A B N   level A against level B over all pairings, both seats, same deals"""
import lite,sys,random,os,multiprocessing as mp
from src.engine import clankers_core as C
from src.ai.clankers import bot as B
import sim
from dataclasses import replace

def one(j): return sim.game(*j)
if __name__=='__main__':
    A,Bb=[getattr(B,x.upper()) for x in sys.argv[1:3]]; N=int(sys.argv[3]); D=list(C.decks())
    jobs=[];
    for k in range(N):
        for i,a in enumerate(D):
            for j,b in enumerate(D):
                sd=9000+1000*k+97*i+13*j; jobs+=[(sd,a,b,A,Bb),(sd,a,b,Bb,A)]
    w=0; ms=[0,0]
    with mp.Pool(int(os.environ.get('P','2'))) as p:
        for n,(r) in enumerate(p.imap(one,jobs,chunksize=2)): w+= .5 if r[0] is None else (r[0]==0)==(n%2==0)
    print("half-turn cap", end=" ") if 0 else None; print(sys.argv[1:],'first wins',round(w/len(jobs),3),'of',len(jobs))
