import math
from collections import defaultdict
D='Couch Naptime Snack Shadow Greg Denial'.split();c=defaultdict(lambda:[0.,0])
# facts at 10,000 looks
import re
for l in open('anp.20'):
    m=re.match(r'(\w+) v (\w+) ([\d.]+)\((\d+)\)',l)
    if m and D.index(m[1])<D.index(m[2]):
        x=c[m[1],m[2]];x[0]+=float(m[3])*int(m[4]);x[1]+=int(m[4])
for l in open('m20.out'):
    a,b,d=map(int,l.split()[:3])
    if a>b:a,b,d=b,a,-d
    x=c[D[a],D[b]];x[0]+=1 if d>0 else .5 if d==0 else 0;x[1]+=1
M={'Couch Naptime':.53,'Couch Snack':.51,'Couch Greg':.50,'Couch Denial':.57,'Naptime Snack':.55,'Naptime Greg':.54,'Naptime Denial':.38,'Snack Greg':.50,'Snack Denial':.55,'Greg Denial':.60}
for k,v in M.items():
    a,b=k.split();x=c[a,b];x[0]+=v*144;x[1]+=144
T=defaultdict(list)
for (a,b),(w,n) in sorted(c.items(),key=lambda t:D.index(t[0][0])*6+D.index(t[0][1])): print(a,b,f'{w/n:.2f} ({n}) +-{100/math.sqrt(n):.0f}');T[a].append(w/n);T[b].append(1-w/n)
print({k:round(sum(v)/5,3) for k,v in T.items()})
