"""rebase.py PICK.json IN.jsonl.. : rows whose changes are counted from the lists before PICK, counted from the lists after it (IN -> b/IN)"""
import sys,json,os
P=json.load(open(sys.argv[1]))['decks']; O=os.environ.get('O','b'); os.makedirs(O,exist_ok=True)
def sub(d,x):
    y=dict(x)
    for c,n in P.get(d,{}).items(): y[c]=y.get(c,0)-n
    return {c:n for c,n in y.items() if n}
for f in sys.argv[2:]:
    with open(O+'/'+os.path.basename(f),'w') as o:
        for l in open(f):
            r=json.loads(l); r['da'],r['db']=sub(r['a'],r['da']),sub(r['b'],r['db']); o.write(json.dumps(r)+'\n')
