"""python wt.py N LEVEL 'power=1.2' 'life=20,danger=1' ...   each set of weights against the default, all pairings, both seats"""
import lite,sys,os,multiprocessing as mp
from dataclasses import replace
from src.engine import clankers_core as C
from src.ai.clankers import bot as B
import sim
def one(j):
    n,sd,a,b,flip,spec,lv=j; w=replace(B.Weights(),**{k:float(v) for k,v in (x.split('=') for x in spec.split(',') if x!='-')}); L=getattr(B,lv.upper())
    r=sim.game(sd,a,b,L,L,*((B.Weights(),w) if flip else (w,B.Weights())))[0]
    return n,.5 if r is None else float((r==0)!=flip)
if __name__=='__main__':
    N=int(sys.argv[1]); D=list(C.decks()); S=sys.argv[3:]; off=int(os.environ.get('SEED','0'))
    J=[(n,20000+off+1000*k+97*i+13*j,a,b,f,sp,sys.argv[2]) for n,sp in enumerate(S) for k in range(N) for i,a in enumerate(D) for j,b in enumerate(D) for f in (False,True)]
    W=[0]*len(S)
    with mp.Pool(int(os.environ.get('P','4'))) as p:
        for n,x in p.imap_unordered(one,J,chunksize=4): W[n]+=x
    g=len(J)/len(S)
    for sp,w in sorted(zip(S,W),key=lambda t:-t[1]): print(f'{w/g:.3f} of {g:.0f}  {sp}')
