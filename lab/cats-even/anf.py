import sys
from collections import defaultdict as dd
J="NONE Bartholomew Brigadier Landlord Whiskers PrimaDonna Duchess Mittens Crumpet Tufts Tabitha Pomf Snuggles Ottoman Pillow LoafingtonII Biscuit Cinnamon Marshmallow Toby DrNaptime Carnage Stranger Eduardo Earl MayhemIV Phantom GaryJr Eclipse Hairball Kevin Unobserved Inkblot Twin Knives Pancake Whispertoes ShadowLoaf Dinners Burglar Delilah".split()
D="Couch Naptime Snack Shadow Greg Denial".split();PL="couch sun bowl".split()
G=[];cur=None
for l in (l for l in open(sys.argv[1]) if l[0] != "H"):
    f=l.split()
    if f[0]=='G':cur=(tuple(map(int,f[1:])),[]);G.append(cur)
    else:
        r,p,j,pl,nh=map(int,f[1:6]);st=list(map(int,f[6:18]));a=int(f[19]);w=int(f[20]);rest=f[24:] if 'V' in f else f[21:]
        cur[1].append((r,p,j,pl,nh,st[:6],st[6:],a,w,rest,int(f[22]) if 'V' in f else -1,int(f[23]) if 'V' in f else 0))
print(len(G),'matches')
W=lambda g,s:1. if g[0][2+s]>g[0][3-s] else 0. if g[0][2+s]<g[0][3-s] else .5
class A:
    def __init__(s):s.n=0;s.t=0.
    def add(s,x):s.n+=1;s.t+=x
    def __str__(s):return f'{s.t/s.n:.2f}({s.n})' if s.n else '-'
def tab(f):
    d=dd(A)
    for g in G:
        for s in (0,1):f(d,g,g[0][s],s,W(g,s))
    return d
def st(d,g,k,s,w):
    for t in g[1]:
        if t[0] in(3,4,6,8,10):
            me,ot=t[5+s],t[6-s]
            b=me[1]-ot[1];d[k,t[0],'better','>1' if b>1 else '<-1' if b<-1 else '~'].add(w)
            c=me[0]-ot[0];d[k,t[0],'score','>3' if c>3 else '<-3' if c<-3 else '~'].add(w)
S=tab(st)
print('\nshare won by how it stands before round r: better(>1,~,<-1) score(>3,~,<-3)')
for k in list(range(6)):
    print(D[k])
    for r in(3,4,6,8,10):print('  round',r,'better',*[str(S[k,r,'better',x]) for x in('>1','~','<-1')],' score',*[str(S[k,r,'score',x]) for x in('>3','~','<-3')])
def ld(d,g,k,s,w):
    for t in g[1]:
        if t[1]==s:
            q='1-3' if t[0]<4 else '4-5' if t[0]<6 else '6-8' if t[0]<9 else '9-10'
            for p in range(3):d[k,q,p,w>.5].add(t[3]==p)
L=tab(ld);print('\nplaces led for, couch/sun/bowl: in matches won | lost')
for k in range(6):print(f'{D[k]:8}',' '.join(q+' '+'|'.join('/'.join(f'{100*L[k,q,p,x].t/max(1,L[k,q,p,x].n):.0f}' for p in range(3)) for x in(True,False)) for q in('1-3','4-5','6-8','9-10')))
# each cat: led, for where, wins the trick, swing in points and in better until the next trick, and match share by when it is played
C={}
for g in G:
    T=g[1]
    for i,t in enumerate(T):
        end=(T[i+1][5],T[i+1][6]) if i+1<len(T) else None
        for s,j,led in((t[1],t[2],True),(1-t[1],t[7],False)):
            k=g[0][s];c=C.setdefault((k,j),dict(n=0,led=0,pl=[0,0,0],lw=A(),aw=A(),ls=A(),as_=A(),lb=A(),ab=A(),first=0,last=0,early=A(),late=A(),ch=0,pe=dd(A)))
            c['n']+=1;won=t[8]==s;nh=(t[4] if led else (t[4] if s==1-t[1] and False else None))
            if end:
                sw=(end[s][0]-end[1-s][0])-(t[5+s][0]-t[6-s][0]);bw=(end[s][1]-end[1-s][1])-(t[5+s][1]-t[6-s][1])
            else:sw=(g[0][2+s]-g[0][3-s])-(t[5+s][0]-t[6-s][0]);bw=0
            if led:c['led']+=1;c['pl'][t[3]]+=1;c['lw'].add(won);c['ls'].add(sw);c['lb'].add(bw)
            else:c['aw'].add(won);c['as_'].add(sw);c['ab'].add(bw)
            r=t[0] if t[0]<6 else t[0]-5
            (c['early'] if r<=2 else c['late']).add(W(g,s))
            if t[9] and won and t[9][0]=='C' and t[9][1]!='-1':c['ch']+=1
print('\ncat: n, led share, led for c/s/b, trick won led/answering, swing points (better) led | answering, match won if played in the first two rounds of its hand / later')
for k in range(6):
    print(D[k])
    for (kk,j),c in sorted(C.items(),key=lambda x:-x[1]['n']):
        if kk!=k or c['n']<len(G)/60:continue
        f=lambda a:f'{a.t/a.n:+.1f}' if a.n else ' -'
        L_=max(1,c['led']);print(f"  {J[j]:12} n {c['n']:4} led {c['led']/c['n']:.2f} {'/'.join(f'{100*x/L_:.0f}' for x in c['pl']):9} won {str(c['lw']):10} {str(c['aw']):10} swing {f(c['ls'])} ({f(c['lb'])}) | {f(c['as_'])} ({f(c['ab'])})  early {c['early']} late {c['late']} chose {c['ch']/c['n']:.2f}")
# sick at the end or during
Q=dd(A);O=dd(A)
for g in G:
    for s in(0,1):
        k=g[0][s];o=g[0][1-s];sick=any(t[5+s][4]>t[5+s][5] for t in g[1]);Q[k,sick].add(W(g,s));O[k,o].add(sick)
print('\nwas sick at the start of some round: share won | never');
for k in range(6):print(f'{D[k]:8}',Q[k,True],Q[k,False],' sick against',' '.join(f'{D[o]} {O[k,o].t/max(1,O[k,o].n):.2f}' for o in range(6) if o!=k))

V=dd(lambda:[0,0])
for g in G:
    for t in g[1]:
        if t[10]>0 and t[10]<t[11]:
            for q in('all',PL[t[3]],'full bowl' if t[3]==2 and t[6-t[1]][4]+2>t[6-t[1]][5] else 'x'):V[q][0]+=1;V[q][1]+=t[8]==t[1]
print('\ncould take the trick and could lose it, and lost it on purpose:',{q:f'{b/a:.2f} of {a}' for q,(a,b) in V.items() if a})
