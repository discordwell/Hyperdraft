"""circle.py ROWS..: how near to even strengths alone could bring the plain table, and which circles hold it apart."""
import sys, json, itertools, math, collections
D=['storm','orchard','fen','thieves','tent','dawn']; w=collections.defaultdict(lambda:[1,2])
for p in sys.argv[1:]:
    for r in map(json.loads,open(p)):
        if r.get('w') in (0,1) and not (r['da'] or r['db'] or r['num']):
            for a,b,x in ((r['a'],r['b'],r['w']==0),(r['b'],r['a'],r['w']==1)): w[a,b][0]+=x; w[a,b][1]+=1
L={k:math.log(x/(n-x)) for k,(x,n) in w.items()}
out=[]
for n in (3,4):
    for c in itertools.permutations(D,n):
        if c[0]==min(c): s=sum(L[c[i],c[(i+1)%n]] for i in range(n)); out.append((s/n,c))
for s,c in sorted(out,reverse=True)[:8]: print(f'{100/(1+math.exp(-s)):.0f} at least:', ' > '.join(c+(c[0],)), [round(100/(1+math.exp(-L[c[i],c[(i+1)%len(c)]]))) for i in range(len(c))])
