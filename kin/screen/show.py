import json
S=json.load(open('/tmp/kin/screen/match.json'))
s=S[len(S)//2]
print({k:(v if k!='board' else '...') for k,v in s.items()})
b=s['board']; print(json.dumps({k:v for k,v in b.items() if k!='cards'})[:1500])
f=b['you']['front']; print(json.dumps(b['cards'][f]) if f else None)
from collections import Counter
c=Counter()
for s in S:
    for e in s['beats']: c[e['kind']]+=1
print(c)
k=0
for s in S:
    if s['kind']=='attack' and k<6: k+=1; print(s['by'],s['label'], s['beats']); 
