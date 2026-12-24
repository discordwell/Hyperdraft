"""Leave one way out of each question and ask for it: with none of the others, with k of them, with all."""
import json,sys,random,re
sys.path.insert(0,'.'); import run
random.seed(5)
G=sys.argv[1].split(','); W='~/wt/wiki-frame/src/wiki/ways/'
def variant(e,ways,test,k,pick=None):
    e=json.loads(json.dumps(e))
    for a in e['asks']:
        w=ways.get(a['q'],[]); base=[x for x in a.get('also',[]) if x not in w]
        rest=[x for x in w if x!=test.get(a['q'])]
        a['also']=base+(rest if k is None else rest[:k])
    return e
for g in G:
    e=run.wiki('now',g); ways=json.load(open(W+g+'.json'))
    test={q:random.choice(w) for q,w in ways.items() if len(w)>2}
    qs=list(test.values()); own={a['q']:a['id'] for a in e['asks']}
    vs=[variant(e,ways,test,k) for k in (0,2,4,None)]
    out=[]
    for f in run.search([(v,qs) for v in vs]):
        out.append((sum(bool(y) and y[0]==own[q] for q,y in zip(test,f)),sum(own[q] in y[:3] for q,y in zip(test,f))))
    print(f'{g:12} of {len(qs)}  top/three with 0,2,4,all:',out)
