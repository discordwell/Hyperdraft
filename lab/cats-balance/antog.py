import sys,itertools,numpy as np
D="Couch Naptime Snack Shadow Greg Denial".split()
T={d:[] for d in D}
for l in open(sys.argv[1]+'.txt'):
    d,o,n=l.split();T[d].append(f'{o}>{n}')
off={};k=0
for d in D:off[d]=k;k+=len(T[d])
rows=[tuple(map(int,l.split())) for l in open(sys.argv[1]+'.out') if len(l.split())==5]
# one linear model for each pair: base + own toggles - their toggles, toggles' effect by opponent shrunk to the deck's mean
n=len(rows);G={}
pairs=[(a,b) for a in range(6) for b in range(a+1,6)]
cols=[];ix={}
def col(x):
    if x not in ix:ix[x]=len(ix)
    return ix[x]
X=np.zeros((n,1000));y=np.zeros(n)
for i,(a,b,d,ma,mb) in enumerate(rows):
    w=1. if d>0 else 0. if d<0 else .5
    if a>b:a,b,ma,mb,w=b,a,mb,ma,1-w
    y[i]=w-.5;X[i,col(('p',a,b))]=1
    for s,u,o,m in((1,a,b,ma),(-1,b,a,mb)):
        for t in range(len(T[D[u]])):
            v=1. if m>>t&1 else 0.
            X[i,col(('m',u,t))]=s*v;X[i,col(('x',u,t,o))]=s*v
X=X[:,:len(ix)]
lam=np.array([.01 if k[0]!='x' else 60. for k in ix])
b=np.linalg.solve(X.T@X+np.diag(lam),X.T@y)
for a_ in range(6):
    for o_ in range(6):
        if a_!=o_:
            for t_ in range(len(T[D[a_]])):
                if ('x',a_,t_,o_) not in ix:ix[('x',a_,t_,o_)]=len(b);b=np.append(b,0.)
for a_,c_ in pairs:
    if ('p',a_,c_) not in ix:ix[('p',a_,c_)]=len(b);b=np.append(b,0.)
print(n,'matches')
for u in range(6):
    print('##',D[u],'  by opponent:',' '.join(D[o] for o in range(6) if o!=u))
    for t,name in enumerate(T[D[u]]):
        m=b[ix[('m',u,t)]];print(f"   {name:24}{100*m:+5.1f} | "+' '.join(f"{100*(m+b[ix[('x',u,t,o)]]):+5.0f}" for o in range(6) if o!=u))
def table(ch):
    P=np.zeros((6,6))
    for a,c in pairs:
        v=.5+b[ix[('p',a,c)]]
        for s,u,o in((1,a,c),(-1,c,a)):
            for t in range(len(T[D[u]])):
                if ch[u]>>t&1:v+=s*(b[ix[('m',u,t)]]+b[ix[('x',u,t,o)]])
        P[a,c]=v;P[c,a]=1-v
    return P
def show(P):
    print('         '+' '.join(f'{x:>7}' for x in D))
    for a in range(6):print(f'{D[a]:8}'+' '.join('      -' if a==c else f'{P[a,c]:7.2f}' for c in range(6)),f'{P[a].sum()/5:.2f}')
print('as served');show(table([0]*6))

# all choices as a linear form: value of pair = base + own - theirs; coordinate descent from many starts
import random
B=np.zeros((6,6));EF=[np.zeros((len(T[D[u]]),6)) for u in range(6)]
for a,c in pairs:B[a,c]=.5+b[ix[('p',a,c)]];B[c,a]=1-B[a,c]
for u in range(6):
    for t in range(len(T[D[u]])):
        for o in range(6):
            if o!=u:EF[u][t,o]=b[ix[('m',u,t)]]+b[ix[('x',u,t,o)]]
def cost(on):
    S=np.array([on[u]@EF[u] if len(on[u]) else np.zeros(6) for u in range(6)])
    P=B+S-S.T;e=0
    for a,c in pairs:e+=max(0,abs(P[a,c]-.5)-.04)**2
    return e+.0003*sum(x.sum() for x in on)
fixed={}
random.seed(1);seen={}
for st in range(60):
    on=[np.array([float(random.random()<.3) for _ in T[D[u]]]) for u in range(6)];c0=cost(on);go=True
    while go:
        go=False
        for u in range(6):
            for t in range(len(on[u])):
                on[u][t]=1-on[u][t];c1=cost(on)
                if c1<c0-1e-9:c0=c1;go=True
                else:on[u][t]=1-on[u][t]
    seen[tuple(int(sum(int(x)<<t for t,x in enumerate(on[u]))) for u in range(6))]=c0
best=sorted((e,ch) for ch,e in seen.items())
for e,ch in best[:6]:
    print(f'{e:.4f}',{D[u]:[T[D[u]][t] for t in range(len(T[D[u]])) if ch[u]>>t&1] for u in range(6) if ch[u]})
show(table(best[0][1]))
