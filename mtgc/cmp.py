import json,sys,math
A,B=[{(r['seed'],i):x for l in open(f'/tmp/mtgc/f/{f}.jsonl') for r in [json.loads(l)] if 'crash' not in r for i,x in enumerate(r['rec'])} for f in sys.argv[1:3]]
for f in sys.argv[1:3]:
    for l in open(f'/tmp/mtgc/f/{f}.jsonl'):
        r=json.loads(l); 
        if 'crash' in r: print(f,r['crash'][-500:])
m=lambda y:sum(y)/len(y); D=[];E=[];same=n=0
for k in A.keys()&B.keys():
    a,b=A[k],B[k]
    if a['lines']!=b['lines']: continue
    n+=1; x=[m(y) for y in a['x']]; y=[m(z) for z in b['x']]; same+=x.index(max(x))==y.index(max(y))
    x=[z-x[0] for z in x[1:]]; y=[z-y[0] for z in y[1:]]; D+=x; E+=y
sec=lambda R:sum(x['s'] for x in R.values())/sum(len(x['x'])*len(x['x'][0]) for x in R.values())
c=sum(p*q for p,q in zip(D,E))/math.sqrt(sum(p*p for p in D)*sum(q*q for q in E))
print(n,'decisions; seconds a playing',round(sec(A),3),round(sec(B),3),'same pick',same,'correlation of gains %.2f'%c)
