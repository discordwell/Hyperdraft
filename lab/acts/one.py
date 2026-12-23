import json,glob
from collections import defaultdict
from mcw import WK
import math
def go(lvl):
    fs=[f for f in glob.glob('/tmp/mce-out/*.jsonl') if ('regular' in f)==(lvl=='regular')]
    if lvl=='regular': fs=[f for f in fs if any(x in f for x in('base','x1.','r1.','r2','r3','x17','x7','x8'))]
    A=defaultdict(lambda:[0,0]); F=defaultdict(lambda:[0,0])
    for f in fs:
        for l in open(f):
            try: r=json.loads(l)
            except: continue
            if r.get('over') not in(0,1) or 'cards' not in r: continue
            for s in(0,1):
                d=r['d'][s]
                if d not in('builder','miner'): continue
                x=r['over']==s; e=r['d'][1-s]; op={c[0] for c in r['cards'] if c[1]==s and c[2]==0}; wk=op&WK[d]
                k=next(iter(wk)) if len(wk)==1 else 'none' if not wk else None
                if k: A[d,k][0]+=x; A[d,k][1]+=1; A[d,k,s][0]+=x; A[d,k,s][1]+=1
                F[d,e,"Alex's Scout" in op][0]+=x; F[d,e,"Alex's Scout" in op][1]+=1
    p=lambda z:f'{100*z[0]/z[1]:.0f}/{z[1]}'
    print(lvl,'hands whose only kind of worker is'); 
    for d in('builder','miner'):
        print(' ',d,{k[1]:(p(v),'first',p(A[(*k,0)]),'second',p(A[(*k,1)])) for k,v in A.items() if len(k)==2 and k[0]==d})
        print('   Scout in the hand against each foe',{e:f'{p(F[d,e,True])} v {p(F[d,e,False])}' for e in('builder','miner','raider','compleated','horrors') if F[d,e,True][1]})
go('hard'); go('regular')
