"""pool.py [-v variant=deck]... FILE:N ... : the guards' wins of each pairing over several tables of N a pairing, with the margin"""
import sys,re,math
T={};S=[];C=[]
for a in sys.argv[1:]:
    f,n=a.rsplit(':',1); n=int(n); L=open(f).read().split('\n'); cr=L[0].split()
    for l in L[1:]:
        m=re.match(r'(\S+)((?:\s+\d+%)+)\s*$',l)
        if not m: break
        v=[int(x) for x in re.findall(r'(\d+)%',m[2])]
        if m[1] not in S: S.append(m[1])
        for c,x in zip(cr,v):
            if c not in C: C.append(c)
            w,k=T.get((m[1],c),(0,0)); T[m[1],c]=(w+round(x*n/100),k+n)
print(f"{'guards win':14}"+''.join(f'{c:>16}' for c in C)+'      all')
def sh(w,k): return f'{100*w/k:5.1f} +-{196*math.sqrt(max(w*(k-w),1)/k**3):4.1f}/{k:<3}' if k else ' '*16
for s in S:
    r=[T.get((s,c),(0,0)) for c in C]; e=[100*w/k for w,k in r if k]; print(f'{s:14}'+''.join(f'{sh(*x):>16}' for x in r)+f'   {sum(e)/len(e):5.1f}')
o=[]
for c in C: e=[100*T[s,c][0]/T[s,c][1] for s in S if (s,c) in T]; o.append(sum(e)/len(e))
print(f"{'':14}"+''.join(f'{x:>16.1f}' for x in o)+f'   {sum(o)/len(o):5.1f}')
