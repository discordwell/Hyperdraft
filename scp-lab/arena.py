"""arena.py secs procs gspec tspec [variant dict] : bots on both seats over all pairings. spec: quick | tries,ahead"""
import sys, json, time, os
sys.path.insert(0,'~/scp-lab')
import rules
from rules import *
from src.ai.scp import bot as B, value as V
from multiprocessing import Process, Queue
HANDW=(dict(Q.GUARD),dict(Q.THIEF)); W0=[list(w) for w in V.WEIGHTS]
def mover(spec,side,r):
    """tries,ahead[,keep][@quick params][+value weights] ; quick[@params] ; regular ; hard"""
    spec,_,wf=spec.partition('+'); spec,_,qf=spec.partition('@')
    gp,tp=json.load(open(qf)) if qf else HANDW
    ww=[[x.get(n,0) for n in V.NAMES] for x in json.load(open(wf)).values()] if wf else W0
    if spec=='quick': return lambda s: Q.pick(s,r,gp,tp)
    if spec in B.LEVELS: b=B.LEVELS[spec]
    else:
        t=spec.split(','); b=B.Budget(int(t[0]),int(t[1]),float(t[2]) if len(t)>2 else 0)
    def go(s):
        Q.GUARD.update(gp); Q.THIEF.update(tp); V.WEIGHTS[:]=ww
        return B.think(s,side,r,b)[0]
    return go
def one(g,h,seed,gs,ts,log=None):
    r=random.Random(seed*31+7); M=[mover(gs,0,r),mover(ts,1,r)]
    s=C.deal((g.boss,list(g.cards)),(h.boss,list(h.cards)),seed*7919+13,FRONT); s.log=[]; n=0
    while s.over is None:
        m=M[s.to_move()[0]](s)
        if log: log(s,m)
        s.do(m); n+=1
    return s,n
def stats(s,n,st,used):
    prev=None; rn=None
    for e in s.log:
        w=e['what']
        if w=='lay': st['laid '+('true' if s.cards[e['card']].kind=='monster' else 'lie')]+=1
        elif w=='open' and e['place']==0: st['office opened']+=1
        elif w=='open': st['opened '+('true' if s.cards[e['card']].kind=='monster' else 'lie')]+=1; st['heat at open']+=0
        elif w=='steal': st['stolen '+('office' if e['place']==0 else 'cell')]+=1
        elif w=='run': st['runs']+=1; st['office runs']+=e['place']==0
        elif w=='lie': st['lie burn']+=e['n']; st['lie heat']+=e['heat']
        elif w in('close','break','take','back','lock','burn','rescue','wreck','look','swap','rotate'): st[w]+=e.get('n',1) if w=='burn' else 1
        if w in('play','lay','door','use'): used[s.cards[e['card']].key]+=1
    st['moves']+=n; st['half']+=s.turn
def work(q,k,procs,secs,gs,ts,v):
    rules.setup(v); t=time.time(); i=k
    while time.time()-t<secs:
        g=SITES[i%4]; h=CREWS[i//4%4]; s,n=one(g,h,i,gs,ts); st=Counter(); used=Counter(); stats(s,n,st,used); q.put((g.key,h.key,s.over,st,used)); i+=procs
    q.put(None)
def run(secs,procs,gs,ts,v={}):
    q=Queue(); P=[Process(target=work,args=(q,k,procs,secs,gs,ts,v)) for k in range(procs)]; [p.start() for p in P]; out=[]; done=0
    while done<procs:
        x=q.get()
        if x is None: done+=1
        else: out.append(x)
    return out
def report(out,head=''):
    N=len(out); W={}; why=Counter(); st=Counter(); used=Counter()
    for g,h,over,a,u in out: W.setdefault((g,h),[]).append(over[0]==0); why[over]+=1; st+=a; used+=u
    tot=sum(sum(x) for x in W.values())/N
    print(f'== {head} {N} matches, guards {100*tot:.0f}%'); print(' '*14+''.join(f'{h.key:>12}' for h in CREWS))
    for g in SITES:
        row=[W.get((g.key,h.key),[]) for h in CREWS]; a=[x for r in row for x in r]
        print(f'{g.key:14}'+''.join(f'{100*sum(x)/max(1,len(x)):7.0f}% {len(x):3}' for x in row)+f'{100*sum(a)/max(1,len(a)):8.0f}%')
    print(' '*14+''.join(f'{100*sum(sum(W.get((g.key,h.key),[])) for g in SITES)/max(1,sum(len(W.get((g.key,h.key),[])) for g in SITES)):7.0f}%    ' for h in CREWS))
    print({f'{"GT"[a]} {b}':round(100*x/N,1) for (a,b),x in why.most_common()}); print({k:round(x/N,2) for k,x in sorted(st.items())},flush=True)
    return used,N
if __name__=='__main__':
    v=eval(sys.argv[5]) if len(sys.argv)>5 else {}
    used,N=report(run(float(sys.argv[1]),int(sys.argv[2]),sys.argv[3],sys.argv[4],v),' '.join(sys.argv[3:]))
    if v.get('used'):
        for side,ds in ((0,SITES),(1,CREWS)):
            for d in ds: print(d.key,{k:round(used[k]/N*4/1,2) for k in sorted({c.key for c in d.cards},key=lambda k:-used[k])})
