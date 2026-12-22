"""tab.py FILE...: the pairing table, first seat's share, length, seconds"""
import sys,json,math
from collections import defaultdict,Counter
M=[json.loads(l) for f in sys.argv[1:] for l in open(f)]
w=defaultdict(lambda:[0,0]); fw=[0,0]; ds=defaultdict(lambda:[0,0]); fd=defaultdict(lambda:[0,0])
for m in M:
    for x,y in((m['a'],m['b']),(m['b'],m['a'])):
        s=.5 if m['won'] is None else float(m['won']==x); w[x,y][0]+=s; w[x,y][1]+=1; ds[x][0]+=s; ds[x][1]+=1
        if x!=y and m['first']==x: fd[x][0]+=s; fd[x][1]+=1
    fw[0]+=m['won']==m['first']; fw[1]+=1
N=sorted(ds)
print(len(M),'matches; turns %.1f; seconds %.1f; who begins wins %.0f; causes %s'%(sum(m['turns'] for m in M)/len(M),sum(m['s'] for m in M)/len(M),100*fw[0]/fw[1],dict(Counter(m['cause'] for m in M))))
print(' '*11+''.join('%11s'%n[:9] for n in N)+'        all  if first')
for x in N: print('%-11s'%x[:11]+''.join('%11s'%('%.0f/%d'%(100*w[x,y][0]/w[x,y][1],w[x,y][1]) if w[x,y][1] and x!=y else '.') for y in N)+'%11.0f%9.0f'%(100*ds[x][0]/ds[x][1],100*fd[x][0]/max(1,fd[x][1])))
