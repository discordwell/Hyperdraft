"""early.py ROWS.. [--k 4] [--kinds play,build] [--min 40]  Per deck and card: won when the card was on offer (in hand and payable) within the side's first k turns / when it was not, the difference and its error, and how often it was taken when offered in those turns."""
import argparse, json, math
from collections import defaultdict
q=argparse.ArgumentParser(); q.add_argument('rows',nargs='+'); q.add_argument('--k',type=int,default=4); q.add_argument('--kinds',default=''); q.add_argument('--min',type=int,default=40); q.add_argument('--top',type=int,default=14); q.add_argument('--taken',action='store_true'); o=q.parse_args()
R=[r for p in o.rows for r in map(json.loads,open(p)) if 'err' not in r and r['w'] is not None]
A=defaultdict(lambda:[0,0]); T=defaultdict(lambda:[0,0]); N=defaultdict(lambda:[0,0]); base=defaultdict(lambda:[0,0])
for r in R:
    for s in (0,1):
        d=(r['a'],r['b'])[s]; x=float(r['w']==s); base[d][0]+=x; base[d][1]+=1; own=[y for y in r['turns'] if y[0]==s and ('main' in y[2] or len(y[2])>0)]
        ts=sorted({y[1] for y in own})[:o.k]; seen={}
        for y in own:
            if y[1] in ts:
                c=set(y[4])
                for k in y[3]: seen[k]=seen.get(k,False) or k in c; n=N[d,k]; n[0]+=1; n[1]+=k in c
        for k,v in seen.items():
            if o.taken and not v: continue
            A[d,k][0]+=x; A[d,k][1]+=1
out=[]
for (d,k),(w,n) in A.items():
    b,m=base[d]; 
    if o.kinds and k.split(':')[0] not in o.kinds.split(','): continue
    if n<o.min or m-n<o.min: continue
    p=w/n; q_=(b-w)/(m-n); se=math.sqrt(p*(1-p)/n+q_*(1-q_)/(m-n)); out.append((p-q_,se,d,k,n,p,q_,N[d,k]))
out.sort(key=lambda z:-z[0]/max(z[1],.01))
print(f'{len(R)} matches, first {o.k} turns, {len(out)} deck-cards')
for z in out[:o.top]+out[-o.top//2:]: print(f'{z[2][:14]:14} {z[3][:40]:40} {100*z[0]:+5.1f} +-{200*z[1]:4.1f}  with {100*z[5]:3.0f}/{z[4]:<4} without {100*z[6]:3.0f}  taken {100*z[7][1]/z[7][0]:3.0f}% of {z[7][0]}')
