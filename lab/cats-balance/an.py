import sys,numpy as np
J="NONE BARTH BRIG LANDLORD WHISK PRIMA DUCHESS MITTENS CRUMPET TUFTS TABITHA POMF SNUGGLES OTTOMAN PILLOW LOAFTON BISCUIT CINN MARSH TOBY DOCTOR CARNAGE STRANGER EDUARDO EARL MAYHEM PHANTOM GARYJR ECLIPSE HAIRBALL KEVIN UNOBS INKBLOT TWIN KNIVES PANCAKE WHISPER LOAF DINNERS BURGLAR JEALOUS".split()
D="Couch Naptime Snack Shadow Greg Denial".split()
R=[tuple(map(int,l.split())) for f in sys.argv[1:] for l in open(f) if len(l.split())==31]
rows=[]
for r in R:
    a,b,d=r[:3];w=1. if d>0 else 0. if d<0 else .5
    rows.append((a,b,w,r[3:17],r[17:]));rows.append((b,a,1-w,r[17:],r[3:17]))
print(len(R),'matches')
M=np.zeros((6,6));N=np.zeros((6,6))
for a,b,w,*_ in rows:M[a,b]+=w;N[a,b]+=1
P=M/np.maximum(N,1)
print('        '+' '.join(f'{x:>7}' for x in D));
for a in range(6):print(f'{D[a]:8}'+' '.join('      -' if a==b else f'{P[a,b]:7.2f}' for b in range(6)),f'{M[a].sum()/N[a].sum():.2f}')
# ridge regression: per deck, y - base[d,o] - (their deck's cats' effect) on cats in deck
n=len(rows)
X=np.zeros((n,6*41));y=np.zeros(n)
for i,(a,b,w,c,o) in enumerate(rows):
    y[i]=w-P[a,b]
    for k in c:X[i,a*41+k]+=1
    for k in o:X[i,b*41+k]-=1
v=np.linalg.solve(X.T@X+20*np.eye(X.shape[1]),X.T@y)
res=y-X@v
for a in range(6):
    idx=[i for i,r in enumerate(rows) if r[0]==a]
    S={}
    for k in range(1,41):
        per=[];
        for o in range(6):
            if o==a:per.append(None);continue
            q=[res[i] for i in idx if rows[i][1]==o and k in rows[i][3]]
            per.append(np.mean(q) if len(q)>20 else 0)
        S[k]=(v[a*41+k],per,sum(k in rows[i][3] for i in idx)/len(idx))
    print('\n##',D[a],'(value of having the cat, points of 100; then by opponent)')
    for k in sorted(S,key=lambda k:-S[k][0]):
        s,per,f=S[k]
        print(f"  {'*' if f>.5 else ' '} {J[k]:9}{100*s:+5.1f} | "+' '.join('    -' if p is None else f'{100*(p+s):+5.0f}' for p in per))
