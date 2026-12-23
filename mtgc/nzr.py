import json,sys,random,math
import collections
R=[x for f in sys.argv[1:] for l in open(f'/tmp/mtgc/f/{f}.jsonl') for r in [json.loads(l)] if 'crash' not in r for x in r['rec']]
print(len(R),'decisions, seconds a line and deal %.3f'%(sum(x['s'] for x in R)/sum(len(x['x'])*len(x['x'][0]) for x in R)))
ch=lambda v:1/(1+math.exp(-max(-30,min(30,(v+955 if v<-500 else v)/22))))
rng=random.Random(1)
def gain(k,t,L=5,close=6.0):
    tot=n=0; ch_=0
    for x in R:
        nl=len(x['x']); idx=[i for i in range(nl) if i<L and x['static'][i]>=x['static'][0]-close or x['lines'][i]==[]]
        m=len(x['x'][0])
        for rep in range(4):
            o=list(range(m)); rng.shuffle(o); a,b=o[:k],o[k:]
            s={i:sum(x['x'][i][w] for w in a)+t*ch(x['static'][i]) for i in idx}; best=max(idx,key=lambda i:(s[i],-i))
            tot+=(sum(x['x'][best][w]-x['x'][0][w] for w in b))/len(b); n+=1; ch_+=best!=0
    return 100*tot/n,100*ch_/n
for k in (1,2,3,4,6,8): print(k,'deals:', '  '.join('trust %.1f: %+.2f (%.0f%% changed)'%(t,*gain(k,t)) for t in (0,.5,1,2,4)))
for L in (2,3,4,5): print('lines',L,'%+.2f'%gain(3,1,L)[0])
sd=[];
for x in R:
    a,b=x['x'][0],x['x'][1]; d=[p-q for p,q in zip(a,b)]; m=sum(d)/len(d); sd.append(math.sqrt(sum((z-m)**2 for z in d)/(len(d)-1)))
print('spread of one deal between two lines: %.3f'%(sum(sd)/len(sd)))
