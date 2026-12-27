"""loo.py game [about|all]: each way of asking, left out of its question, asked: does the question still stand on top? Prints those that do not."""
import sys,json; sys.path.insert(0,'~/lab/ask15a'); import lib
g=sys.argv[1]; what=sys.argv[2] if len(sys.argv)>2 else 'of-'
e=lib.wiki('now',g); pairs=[]; keys=[]
own=[a for a in e['asks'] if what=='all' or a['id'].startswith(what)]
rounds=max(len(a.get('also',[])) for a in own)
name={a['id']:a['q'] for a in e['asks']}
for r in range(rounds):
    v=json.loads(json.dumps(e)); qs=[]
    for a in v['asks']:
        if (what=='all' or a['id'].startswith(what)) and len(a.get('also',[]))>r: qs.append((a['id'],a['also'].pop(r)))
    pairs.append((v,[q for _,q in qs])); keys.append(qs)
top=three=n=0
for qs,f in zip(keys,lib.search(pairs)):
    for (id,q),y in zip(qs,f):
        n+=1; top+=bool(y) and y[0]==id; three+=id in y[:3]
        if not y or y[0]!=id: print(f"  {q} [{name[id]}] => {name.get(y[0],y[0]) if y else 'NOTHING'}")
print(g,n,'ways: on top',top,'among three',three)
