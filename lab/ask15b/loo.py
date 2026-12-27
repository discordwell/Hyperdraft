"""loo.py [games]: the asked questions with their own wording taken out of the ways (ten folds): how many still come out on top. --show prints the misses."""
import sys; from lib import *
KINDS=(("c","cards"),("d","decks"),("t","words"),("u","pages"))
STOP=set("a an the and or of to in on at is are was were be been am i im me my we you your it its this that these those do does did how what whats why when where which who with without for from by as if then than so can could will would should may might must have has had get got there their they them he she his her about into out up down any some all just only please".split())
key=lambda q: ' '.join(sorted({re.sub(r'(ing|ed|es|s|e)$','',w) for w in re.findall(r"[a-z]+|\d+",q.lower().replace("'",'').replace('’','')) if w not in STOP}))
def run(g,same=None,show=False):
    e=wiki('now',g); d=json.loads((W/f'tests/wiki/asked/{g}.json').read_text())
    if same is not None: e['same']=same
    called={a['id']:a['q'] for a in e['asks']}|{f"{k}:{x['id']}":x['name'] for k,part in KINDS for x in e[part]}
    right={}
    for a,v in d.items():
        for q in v: right.setdefault(q,set()).add(a)
    qs=sorted(right); folds=[qs[i::10] for i in range(10)]; pairs=[]
    for f in folds:
        out={key(q) for q in f}; e2=json.loads(json.dumps(e))
        for a in e2['asks']: a['also']=[w for w in a.get('also',[]) if key(w) not in out]
        pairs.append((e2,f))
    n1=n3=n=0; miss=[]
    for (e2,f),F in zip(pairs,search(pairs)):
        for q,z in zip(f,F):
            n+=1; names=[called.get(x,x) for x in z]
            ok=bool(names) and names[0] in right[q]; n1+=ok; n3+=any(x in right[q] for x in names[:3])
            if not ok: miss.append((q,names[:1],sorted(right[q])[0]))
    if show:
        for m in miss: print('  ',m)
    return n,n1,n3
if __name__=='__main__':
    show='--show' in sys.argv
    for g in [x for x in sys.argv[1:] if x[0]!='-'] or G: print(g,*run(g,show=show),flush=True)
