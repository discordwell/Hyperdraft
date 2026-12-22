import json,sys,collections
c=collections.Counter()
for l in sys.stdin:
    if l.startswith('{'):
        r=json.loads(l)
        if r['win'] and r['win']!=sys.argv[1]: continue
        for h in r['held']: c[h]+=1
print(c.most_common())
