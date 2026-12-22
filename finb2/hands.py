import json,sys
from collections import defaultdict
sys.argv=[sys.argv[0]]+sys.argv[1:]
exec(open('/tmp/finb2/pairs.py').read().split("print(len(rows)")[0])
def rate(d,sel,key,least):
    o=defaultdict(lambda:[0,0]); n=w=0
    for r in sel:
        for i,x in ((0,r['da']),(1,r['db'])):
            if x!=d: continue
            n+=1; w+=r['w']==i
            for c in set(key(r,i)): o[c][0]+=1; o[c][1]+=r['w']==i
    return f"{w/max(n,1):.2f} of {n}: "+"; ".join(f"{c} {b/a:.2f}({a})" for c,(a,b) in sorted(o.items(),key=lambda x:-x[1][1]/x[1][0]) if a>=least)
for d in D:
    print('==',d); print('  open',rate(d,rows,lambda r,i:r['open'][i],20)); print('  by turn 3',rate(d,rows,lambda r,i:r['early'][i],20))
    for b in D:
        if b==d: continue
        rs=[r for r in rows if {r['da'],r['db']}=={d,b}]
        s=rate(d,rs,lambda r,i:r['played'][i],12).split(': ',1); L=s[1].split('; ')
        print('  v',b,s[0],'| best played:','; '.join(L[:5]),'| worst:','; '.join(L[-3:]))
