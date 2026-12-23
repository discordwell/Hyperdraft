"""even2.py [--rows-regular ..] [--rows-hard ..] --show pick.json.. : two steps. Regular's matches say what each change is worth against all and how far it evens
its deck's pairings (the axis of need.py); Hard's matches say how much of either holds there (s1, s2) and correct it; the table at Hard comes from Hard's own plain matches."""
import sys, os, json, argparse, itertools, random, math, numpy as np
sys.path.insert(0,'/tmp/kineven'); sys.path.insert(0,'$LEAD/reports/even')
from need import AX, D, G
q=argparse.ArgumentParser(); q.add_argument('--reg',nargs='+'); q.add_argument('--hard',nargs='+'); q.add_argument('--show',nargs='*',default=[]); q.add_argument('--search',type=int,default=0); q.add_argument('--most',type=int,default=4); q.add_argument('--price',type=float,default=.003); q.add_argument('--out',default=''); q.add_argument('--ban',default=''); q.add_argument('--worth',action='store_true')
def load(ps,lv): return [r for p in ps for r in map(json.loads,open(p)) if r.get('w') in (0,1) and r['level'].startswith(lv)]
def feat(r):
    a,b=r['a'],r['b']; s=1 if D.index(a)<D.index(b) else -1; q=(a,b) if s>0 else (b,a); o={('pair',q):s,('first',):1 if r.get('first')==0 else -1}
    if r.get('level')=='hard': o['main',q]=s
    for d,e,delta,s in ((a,b,r['da'],1),(b,a,r['db'],-1)):
        for c,n in delta.items(): o['all',d,c]=s*n; o['need',d,c]=s*n*AX[d][e]
        for k,v in r['num'].items():
            if k in G.NUMBERS and G.NUMBERS[k][0]==G.CRYSTAL[d]: o['all',d,(k,v)]=s; o['need',d,(k,v)]=s*AX[d][e]
    return o
def matrix(rows,names,grow=True):
    I=[];J=[];V=[]
    for i,r in enumerate(rows):
        for k,v in feat(r).items():
            if k not in names:
                if not grow: continue
                names[k]=len(names)
            I.append(i);J.append(names[k]);V.append(v)
    X=np.zeros((len(rows),len(names)),np.float32); X[I,J]=V; return X,np.array([r['w']==0 for r in rows],float)
def solve(X,y,m,P,t=None):                     # logistic with a normal expectation: mean m, precision P
    t=m.copy() if t is None else t
    for _ in range(15):
        z=X@t; p=1/(1+np.exp(-z)); H=((X*(p*(1-p))[:,None].astype(np.float32)).T@X).astype(float)+P; d=np.linalg.solve(H,X.T@(y-p)-P@(t-m)); t=t+d
        if abs(d).max()<1e-5: break
    z=X@t; ev=(y*z-np.logaddexp(0,z)).sum()-.5*(t-m)@P@(t-m)+.5*np.linalg.slogdet(P)[1]-.5*np.linalg.slogdet(H)[1]; return t,H,float(ev)
if __name__=='__main__':
    o=q.parse_args(); R,Hd=load(o.reg,'regular'),load(o.hard,'hard'); names={}; matrix(Hd,names); XR,yR=matrix(R,names); XH,yH=matrix(Hd,names,False); N=list(names); n=len(N)
    kind=np.array([k[0] for k in N]); sd=np.array([{'pair':.7,'first':.3,'main':.01,'all':.14,'need':.12}[k] for k in kind]); tR,HR,_=solve(XR,yR,np.zeros(n),np.diag(1/sd**2)); CR=np.linalg.inv(HR); print(len(R),'of Regular,',len(Hd),'of Hard')
    A,E=np.flatnonzero(kind=='all'),np.flatnonzero(kind=='need'); rest=np.array([{'pair':.7,'first':.3,'main':.3}.get(k,0) for k in kind]); best=None; told={}
    def go(s1,s2,q1,q2):
        S=np.diag(np.where(rest>0,rest,1.)**2); m=np.zeros(n); f=np.zeros(n); f[A]=s1; f[E]=s2; ix=np.r_[A,E]; S[np.ix_(ix,ix)]=CR[np.ix_(ix,ix)]*np.outer(f[ix],f[ix])+np.diag(np.where(kind[ix]=='all',q1,q2)**2); m[ix]=f[ix]*tR[ix]
        return solve(XH,yH,m,np.linalg.inv(S))
    for q1,q2 in ((.05,.03),(.08,.03),(.05,.06),(.03,.03)):
        ev=go(1.,.7,q1,q2)[2]; told[ev]=q1,q2
    q1,q2=told[max(told)]; g={}
    for s1 in (.7,.85,1.,1.15):
        g[s1]=go(s1,.7,q1,q2)[2]
    s1=max(g,key=g.get); h={}
    for s2 in (0.,.25,.5,.75,1.,1.25,1.5): h[s2]=go(s1,s2,q1,q2)[2]
    w=np.array([math.exp(v-max(h.values())) for v in h.values()]); w/=w.sum(); m2=float((w*np.array(list(h))).sum()); print(f'against all {s1} of Regular holds at Hard; of the evening:',', '.join(f'{k}: {x:.2f}' for k,x in zip(h,w)),f'-> {m2:.2f}; own part {q1} {q2}')
    t,H,ev=go(s1,m2,q1,q2); C=np.linalg.inv(H); T=(t[:,None]+np.linalg.cholesky(C)@np.random.default_rng(1).standard_normal((n,400))).T
    P=[(a,b) for i,a in enumerate(D) for b in D[i+1:]]
    def table(pick):
        rows=[dict(a=a,b=b,da=pick['decks'].get(a,{}),db=pick['decks'].get(b,{}),num=pick['numbers'],w=0,level='hard') for a,b in P]; X=matrix(rows,names,False)[0]; X[:,names['first',]]=0; return 1/(1+np.exp(-T@X.T))
    def show(pick,name=''):
        p=table(pick); m=p.mean(0); s=p.std(0); two={**{x:m[i] for i,x in enumerate(P)},**{x[::-1]:1-m[i] for i,x in enumerate(P)}}; off=abs(p-.5)
        print('\n##',name,'; '.join([f"{d}: "+', '.join(f'{v:+d} {c}' for c,v in x.items()) for d,x in pick['decks'].items() if x]+[f'{k} {v}' for k,v in pick['numbers'].items()]) or 'as served')
        print(' '*9+' '.join(f'{b[:7]:>7}' for b in D)+'    all')
        for a in D: print(f'{a:9}'+' '.join(f'{100*two[a,b]:7.0f}' if a!=b else '      -' for b in D)+f'  {100*np.mean([two[a,b] for b in D if b!=a]):5.1f}')
        print(f'margin of a pairing +-{196*s.mean():.0f}; worst {50+100*abs(m-.5).max():.0f}, expected worst {50+100*off.max(1).mean():.0f}; mean distance {100*abs(m-.5).mean():.1f}; all within 60 to 40: {100*(off.max(1)<.1).mean():.0f} in 100')
    if o.worth:
        for d in D:
            print('==',d)
            cs=[k[2] for k in N if k[0]=='all' and k[1]==d]; cards=[c for c in cs if isinstance(c,str)]; mean={w:T[:,[names[w,d,c] for c in cards]].mean(1) for w in ('all','need')}
            for c in sorted(cs,key=lambda c:-T[:,names['need',d,c]].mean()):
                x,y=(T[:,names[w,d,c]]-(mean[w] if isinstance(c,str) else 0) for w in ('all','need')); print(f'  {str(c):32} all {25*x.mean():+5.1f} +-{49*x.std():3.1f}   evens {25*y.mean():+5.1f} +-{49*y.std():3.1f}')
    for s in o.show: show(json.load(open(s)) if s!='served' else dict(decks={},numbers={}),s)
    if o.search:
        from cloud import reach
        ban=set(o.ban.split(',')); base=T@matrix([dict(a=a,b=b,da={},db={},num={},w=0,level='hard') for a,b in P],{**names},False)[0].T+T[:,[names['first',]]]
        idx={d:[(i,1 if a==d else -1,b if a==d else a) for i,(a,b) in enumerate(P) if d in (a,b)] for d in D}; memo={}
        def part(d,x):
            k=(d,tuple(sorted(x.items(),key=str)))
            if k not in memo:
                z=np.zeros_like(base)
                for c,v in x.items():
                    if ('all',d,c) in names:
                        for i,s,e in idx[d]: z[:,i]+=s*v*(T[:,names['all',d,c]]+AX[d][e]*T[:,names['need',d,c]])
                memo[k]=z
            return memo[k]
        R_={d:{c:r for c,r in reach(G,d).items() if c not in ban and d+':'+c not in ban and ('all',d,c) in names} for d in D}; nums=[(d,(k,v)) for k,(cr,_,*vs) in G.NUMBERS.items() for v in vs for d in D if G.CRYSTAL[d]==cr and k not in ban and ('all',d,(k,v)) in names]
        def score(parts,ch): off=abs(1/(1+np.exp(-(base+sum(parts.values()))))-.5); return off.max(1).mean()+.5*off.mean()+o.price*sum((sum(v for c,v in x.items() if isinstance(c,str) and v>0)+sum(1 for c in x if not isinstance(c,str))) for x in ch.values())
        low=9
        for seed in range(o.search):
            rng=random.Random(seed); ch={d:{} for d in D}; parts={d:part(d,{}) for d in D}; now=score(parts,ch); top=(now,ch); S=int(os.environ.get("STEPS","6000"))
            for st in range(S):
                heat=.012*(1-st/S)**2+1e-5; d=rng.choice(D); x=dict(ch[d])
                if nums and rng.random()<.25:
                    d,k=rng.choice(nums); x=dict(ch[d]); x.pop(k) if k in x else x.__setitem__(k,1)
                else:
                    down=[c for c,(lo,hi) in R_[d].items() if x.get(c,0)>lo]; up=[c for c,(lo,hi) in R_[d].items() if x.get(c,0)<hi]
                    if rng.random()<.4: down=[c for c in down if x.get(c,0)>0] or down; up=[c for c in up if x.get(c,0)<0] or up
                    a,b=rng.choice(down),rng.choice(up)
                    if a==b: continue
                    x[a]=x.get(a,0)-1; x[b]=x.get(b,0)+1; x={c:v for c,v in x.items() if v}
                    if sum(v for c,v in x.items() if isinstance(c,str) and v>0)>o.most: continue
                np_={**parts,d:part(d,x)}; nc={**ch,d:x}; s=score(np_,nc)
                if s<now or rng.random()<math.exp((now-s)/heat): ch,parts,now=nc,np_,s
                if now<top[0]: top=(now,ch)
            pick=dict(decks={d:{c:v for c,v in x.items() if isinstance(c,str)} for d,x in top[1].items() if any(isinstance(c,str) for c in x)},numbers={c[0]:c[1] for x in top[1].values() for c in x if not isinstance(c,str)}); show(pick,f'search {seed}, {top[0]:.4f}')
            if o.out and (seed==0 or top[0]<low):
                low=top[0]; json.dump(pick,open(o.out,'w'),indent=1)
