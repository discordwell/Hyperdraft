import sys, random, time
import os; sys.path.insert(0,os.environ.get('SRC','~/scp-lab/fast'))
from src.cards.scp.site import *
from src.engine import scp_core as C
from src.ai.scp import quick as Q
from collections import Counter
def play(g,h,seed,gp=None,tp=None,log=False,st=None):
    gp=gp or Q.GUARD; tp=tp or Q.THIEF
    r=random.Random(seed); s=C.deal((g.boss,list(g.cards)),(h.boss,list(h.cards)),seed*7919+13,FRONT)
    if st is not None: s.log=[]
    n=0
    while s.over is None:
        n+=1
        if n>3000: raise RuntimeError('endless')
        s.do(Q.pick(s,r,gp,tp))
    if st is not None:
        for e in s.log:
            w=e['what']
            if w=='lay': st['laid '+('true' if s.cards[e['card']].kind=='monster' else 'lie')]+=1
            elif w=='open' and e['place']==0: st['office opened']+=1
            elif w=='open': st['opened '+('true' if s.cards[e['card']].kind=='monster' else 'lie')]+=1
            elif w=='steal': st['stolen '+('office' if e['place']==0 else 'cell')]+=1
            elif w=='run': st['runs']+=1; st['office runs']+=e['place']==0
            elif w=='lie': st['lie burn']+=e['n']
            elif w in('close','break','take','back','lock','burn'): st[w]+=e.get('n',1) if w=='burn' else 1
        st['moves']+=n; st['half']+=s.turn
    return s
def table(gp=None,tp=None,n=60,seed0=0,sites=SITES,crews=CREWS,quiet=False):
    st=Counter(); W={}; why=Counter()
    for g in sites:
        for h in crews:
            w=0
            for i in range(n):
                s=play(g,h,seed0+i,gp,tp,st=st); w+=s.over[0]==0; why[s.over]+=1
            W[g.key,h.key]=w/n
    N=n*len(sites)*len(crews)
    if not quiet:
        print(' '*14+''.join(f'{h.key:>11}' for h in crews))
        for g in sites: print(f'{g.key:14}'+''.join(f'{100*W[g.key,h.key]:10.0f}%' for h in crews)+f'{100*sum(W[g.key,h.key] for h in crews)/len(crews):8.0f}%')
        print({f'{"GT"[a]} {b}':round(100*v/N,1) for (a,b),v in why.most_common()})
        print({k:round(v/N,2) for k,v in sorted(st.items())})
    return W,st,why
if __name__=='__main__':
    t=time.time(); W,st,why=table(n=int(sys.argv[1])); print(round(time.time()-t,1),'s', round((time.time()-t)/ (int(sys.argv[1])*16)*1000,2),'ms a match', round((time.time()-t)/st['moves']*1e6),'us a move')
