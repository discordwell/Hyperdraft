"""cal2.py PREFIX   what the harness told in the first line of each turn against how the match ended; and by deck, wins and minutes"""
import re,glob,json,sys
from collections import defaultdict
B=defaultdict(list); W=defaultdict(list)
for f in sorted(glob.glob('$LEAD/reports/strong/series-hearthstone/hearthstone-haiku-%s*.jsonl'%sys.argv[1])):
    t=open(f).read(); won='You won' in t; lost='You lost' in t
    if not (won or lost): continue
    P=[]
    for l in t.splitlines():
        try: d=json.loads(l)
        except ValueError: continue
        if d.get('type')!='user': continue
        c=d['message']['content']
        for p in c if isinstance(c,list) else []:
            if p['type']!='tool_result': continue
            r=p['content']; r=r if isinstance(r,str) else '\n'.join(x.get('text','') for x in r)
            m=re.search(r'^1\. WINS (\d+)% of',r,re.M); n=re.search(r'^Your turn (\d+)\.',r,re.M)
            if m: P.append((int(n[1]) if n else 0,int(m[1])))
    seen=set()
    for n,p in P:
        if n in seen: continue
        seen.add(n); B[(min(n,5),p//20 if p<100 else 4)].append((p,won))
print('turn  told  won  n')
for n in range(6):
    v=[x for (a,b),x in B.items() if a==n for x in x]
    if v: print(n, round(sum(p for p,_ in v)/len(v)), round(100*sum(w for _,w in v)/len(v)), len(v), ' '.join(f'[{20*b}-: told {sum(p for p,_ in B[(n,b)])/len(B[(n,b)]):.0f} won {100*sum(w for _,w in B[(n,b)])/len(B[(n,b)]):.0f} n{len(B[(n,b)])}]' for b in range(5) if B.get((n,b))))
