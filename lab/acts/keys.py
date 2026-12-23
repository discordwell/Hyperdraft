import json,sys,collections
c=collections.Counter();h=collections.Counter()
for l in open(sys.argv[1]):
    r=json.loads(l)
    if 'err' in r: continue
    for s,t,d,of,ch in r['turns']:
        for k in of:c[k]+=1
        for k in set(ch):h[k]+=1
for k,v in sorted(c.items()): print(f'{k} {h[k]}/{v}',end='; ')
print()
