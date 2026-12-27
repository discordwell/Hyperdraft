import sys,math
D='Couch Naptime Snack Shadow Greg Denial'.split(); c={}
for l in open(sys.argv[1]):
    f=l.split()
    if len(f)<3: continue
    a,b,d=map(int,f[:3])
    M=int(sys.argv[2]) if len(sys.argv)>2 else 3
    if b==M: a,b,d=b,a,-d
    x=c.setdefault(b,[0,0]); x[1]+=1; x[0]+= 1 if d>0 else .5 if d==0 else 0
for b,(w,n) in sorted(c.items()): print('v',D[b],f'{w/n:.2f} ({n}) +-{100/math.sqrt(n):.0f}')
w=sum(x[0] for x in c.values());n=sum(x[1] for x in c.values());print('all',round(w/n,3),n)
