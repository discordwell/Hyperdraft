import json,sys,glob,collections
exec(open('/tmp/mtgb/decks.py').read().split("W=coll")[0].split('"""')[2])
P=collections.defaultdict(lambda:[0,0])
for p in sys.argv[1:]:
    for f in glob.glob('/tmp/mtgb/out/'+p):
        for l in open(f):
            if not l.startswith('{"k"'): continue
            r=json.loads(l)
            if r['win'] is None: continue
            for i in (0,1): P[sh((r['a'],r['b'])[i]),(r['A'],r['B'])[i]][r['win']!=i]+=1
for d in N.values(): print(d,{b:P[d,b] for b in ('hard','regular')})
