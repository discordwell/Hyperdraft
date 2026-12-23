import json,sys,random,math
R=[x for f in sys.argv[1:] for l in open(f'/tmp/mtgc/f/{f}.jsonl') for r in [json.loads(l)] if 'crash' not in r for x in r['rec']]
for l in open(f'/tmp/mtgc/f/{sys.argv[1]}.jsonl'):
    r=json.loads(l)
    if 'crash' in r: print(r['crash'][-600:]); break
print(len(R),'decisions, seconds a way and deal %.3f'%(sum(x['s'] for x in R)/max(1,sum(len(x['x'])*len(x['x'][0]) for x in R))))
ch=lambda v:1/(1+math.exp(-max(-30,min(30,(v+955 if v<-500 else v)/22))))
rng=random.Random(1)
def gain(k,t,R=R):
    tot=n=c=0
    for x in R:
        m=len(x['x'][0])
        for rep in range(4):
            o=list(range(m)); rng.shuffle(o); a,b=o[:k],o[k:]; I=range(len(x['x'])); s=[sum(x['x'][i][w] for w in a)+t*ch(x['static'][i]) for i in I]; best=max(I,key=lambda i:s[i]); own=x['own']
            tot+=sum(x['x'][best][w]-x['x'][own][w] for w in b)/len(b); n+=1; c+=best!=own
    return 100*tot/n,100*c/n
for k in (1,2,3,4,6): print(k,'deals:', '  '.join('trust %.1f: %+.2f (%.0f%%)'%(t,*gain(k,t)) for t in (0,.5,1,2,4)))
for x in R[:0 if len(sys.argv)<3 else 40]: 
    m=[sum(y)/len(y) for y in x['x']]; print(x['deck'][:8],'T',x['turn'],x['step'][:8],x['top'] or '',' | '.join(f"{'*' if i==x['own'] else ''}{l} {v} -> {a:.3f}" for i,(l,v,a) in enumerate(zip(x['lines'],x['static'],m))))
