import json,sys,collections
rows=[json.loads(l) for l in open(sys.argv[1])]
s=[r for r in rows if r['sure']]
print('by length',sorted(collections.Counter((min(len(r['line']),9),r['won']) for r in s).items()))
print('nodes of the sure ones',sorted(r['nodes'] for r in s)[::8])
for r in s:
    b=[c for c in r['check'] if c is not True]
    if b: print('CHECK',r['d'],r['seed'],r['turn'],b[:2],len(b),r['line'][:6])
print('MISSED')
for r in s:
    if not r['won']: print(r['d'],r['seed'],r['turn'],'nodes',r['nodes'],r['line'])
print('DEATHS')
for r in rows:
    if r.get('dead') and r.get('save'): print(r['d'],r['seed'],r['turn'],'threat',r['threat'],r['save'])
