"""pool.py files... : each pair over all files together, with its error (95 in 100)"""
import sys,math
from collections import defaultdict
D='Couch Naptime Snack Shadow Greg Denial'.split(); w=lambda d:1 if d>0 else .5 if d==0 else 0
c=defaultdict(list); first=[]
for f in sys.argv[1:]:
    for l in open(f):
        r=list(map(int,l.split())); first.append(w(r[3]))
        if r[0]!=r[1]: c[min(r[:2]),max(r[:2])].append(w(r[3]) if r[0]<r[1] else 1-w(r[3]))
def m(v): a=sum(v)/len(v); s=math.sqrt(sum((x-a)**2 for x in v)/max(1,len(v)-1)/len(v)); return f"{100*a:.1f} +-{196*s:.1f} ({len(v)})"
print('first seat',m(first))
for (a,b),v in sorted(c.items()): print(f"  {D[a]}-{D[b]} {m(v)}")
