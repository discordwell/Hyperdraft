import json,pstats,sys
from collections import defaultdict
A0,B0=sys.argv[1:3]
a,b=json.load(open(A0+".json")),json.load(open(B0+".json"))
print([(k,a[k],b[k]) for k in a if a[k][0]!=b[k][0]][:12], sum(a[k][1]!=b[k][1] for k in a))
A,B=pstats.Stats(A0+".prof"),pstats.Stats(B0+".prof"); print(A.total_tt,B.total_tt); A,B=A.stats,B.stats
def key(k): return (k[0].split("/src/")[-1],k[2])
ca,cb=defaultdict(lambda:[0,0]),defaultdict(lambda:[0,0])
for S,c in ((A,ca),(B,cb)):
    for k,v in S.items(): c[key(k)][0]+=v[0]; c[key(k)][1]+=v[2]
D=sorted(((cb[k][0]-ca[k][0],round(cb[k][1]-ca[k][1],3),ca[k][0],k) for k in set(ca)|set(cb)),key=lambda x:-x[1])
for d in D[:22]: print(d)
