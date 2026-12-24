import sys, os, json, glob
sys.path.insert(0, os.getcwd())
from src.table import store
from src.table.match import Match, PLACE
F=sys.argv[1]
def walk(a,b,at=''):
    if type(a)!=type(b): out.append((at,str(a)[:90],str(b)[:90])); return
    if isinstance(a,dict):
        for k in a.keys()|b.keys():
            if k not in a or k not in b: out.append((at+'/'+k,'-' if k not in a else str(a[k])[:90],'-' if k not in b else str(b[k])[:90]))
            else: walk(a[k],b[k],at+'/'+k)
    elif isinstance(a,list):
        if len(a)!=len(b): out.append((at+'#len',len(a),len(b),str(a)[:200],str(b)[:200])); return
        for i,(x,y) in enumerate(zip(a,b)): walk(x,y,f'{at}/{i}')
    elif a!=b: out.append((at,a if not isinstance(a,str) else a[:90],b if not isinstance(b,str) else b[:90]))
for f in sorted(glob.glob(F+'/*.json')):
    r=json.load(open(f))
    if 'setup' not in r or 'position' not in r: continue
    m=Match.replay(r['id'],store._setup(r),r['log']); mine=json.loads(json.dumps(m.written()[1])); out=[]
    a,b=json.loads(r['position']),json.loads(mine['position'])
    ka,kb=[json.dumps(x) for x in a[0]],[json.dumps(x) for x in b[0]]
    print(r['setup']['game'],'same' if r['position']==mine['position'] else 'OTHER','mark',all(r[k]==mine[k] for k in PLACE))
    for x in ka:
        if x not in kb: print('   C',x[:300])
    for x in kb:
        if x not in ka: print('   P',x[:300])
    continue
    if out: print(r['setup']['game'],len(out)); [print('   ',o) for o in out[:6]]
