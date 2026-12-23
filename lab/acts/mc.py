import json,glob,os,math,sys
from collections import defaultdict
lvl=sys.argv[1]
fs=[f for f in glob.glob('/tmp/mce-out/*.jsonl') if ('regular' in f)==(lvl=='regular')]
if lvl=='regular': fs=[f for f in fs if any(x in f for x in('base','x1.','r1.','r2','r3','x17','x7','x8'))]
W=defaultdict(lambda:[0,0]); B=defaultdict(lambda:[0,0]); P=defaultdict(lambda:[0,0]); T=defaultdict(lambda:[0,0]); n=0
F=defaultdict(lambda:[[0,0],[0,0]])
for f in fs:
    for l in open(f):
        try: r=json.loads(l)
        except: continue
        if r.get('over') not in (0,1) or 'cards' not in r: continue
        n+=1; op=defaultdict(set); first=defaultdict(dict)
        for c in r['cards']:
            nm,s,dr,pl=c[:4]
            d=r['d'][s]; P[d,nm][0]+=1; P[d,nm][1]+=pl is not None
            if dr==0: op[s].add(nm)
            if pl is not None and pl<=1+s*0+1: first[s][nm]=pl
        for s in (0,1):
            d=r['d'][s]; x=r['over']==s; B[d][0]+=x; B[d][1]+=1
            for nm in op[s]:
                W[d,nm][0]+=x; W[d,nm][1]+=1
                z=F[d,nm][0 if nm in first[s] else 1]; z[0]+=x; z[1]+=1
print(lvl,n,'matches',{d:f'{100*a/b:.0f}' for d,(a,b) in B.items()})
out=[]
for (d,nm),(w,m) in W.items():
    b,t=B[d]
    if m<60 or t-m<60: continue
    p=w/m;q=(b-w)/(t-m); se=math.sqrt(p*(1-p)/m+q*(1-q)/(t-m)); out.append((p-q,se,d,nm,m,p,q))
out.sort(key=lambda z:-z[0])
pick=set(sys.argv[2].split(',')) if len(sys.argv)>2 else None
for z in ([z for z in out if z[3] in pick] if pick else out[:16]+out[-8:]):
    a,b=F[z[2],z[3]]
    print(f'{z[2]:10} {z[3]:30} in the first hand {100*z[0]:+5.1f} +-{200*z[1]:.1f} ({z[4]}) drawn&played {100*P[z[2],z[3]][1]/P[z[2],z[3]][0]:.0f}%  down on the first two turns {100*a[0]/max(1,a[1]):.0f}/{a[1]} not {100*b[0]/max(1,b[1]):.0f}/{b[1]}')
