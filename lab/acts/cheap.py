import json,os,math,sys
sys.path.insert(0,'~/wt/library')
from collections import defaultdict
from src.engine.hearthstone_core import CARDS
import src.ai.hearthstone.registry
H=os.path.expanduser('~/lab/nine-even/out/')
R={}
for lv,fs in (('hard',['h0.jsonl','lc1.jsonl']),('regular',['r0.jsonl','rc1.jsonl','rc2.jsonl','rn1.jsonl','rp1.jsonl'])):
    W=defaultdict(lambda:[0,0]); B=defaultdict(lambda:[0,0])
    for f in fs:
        for l in open(H+f):
            r=json.loads(l)
            if r['w'] not in(0,1): continue
            for s in (0,1):
                d=((r['a'],r['b'])[s],r['first']==s); x=r['w']==s; B[d][0]+=x; B[d][1]+=1
                for c in set(r['keep'][s]): W[d,c][0]+=x; W[d,c][1]+=1
    for c in {c for _,c in W}:
        for first in (True,False):
            L=[]
            for (d,k),(a,n) in W.items():
                if k!=c or d[1]!=first: continue
                b,m=B[d]
                if n<8: continue
                p=a/n;q=(b-a)/(m-n); L.append((p-q,max(p*(1-p),.05)/n+q*(1-q)/(m-n),n))
            if L: w=sum(1/v for _,v,_ in L); R[lv,c,first]=(sum(x/v for x,v,_ in L)/w,1/math.sqrt(w),sum(n for *_,n in L))
g=lambda z:f'{100*z[0]:+5.1f} +-{200*z[1]:4.1f} ({z[2]})' if z else '-'
rows=[]
for k,c in CARDS.items():
    if c.kind=='minion' and c.cost<=3 and ('regular',k,True) in R: rows.append((R['regular',k,True][0],k,c))
for x,k,c in sorted(rows,key=lambda z:-z[0]): print(f'{c.name:20} {c.cls[:4]} {c.cost} {c.atk}/{c.hp} begins: Hard {g(R.get(("hard",k,True)))} Regular {g(R.get(("regular",k,True)))} | second: Hard {g(R.get(("hard",k,False)))} Regular {g(R.get(("regular",k,False)))}')
