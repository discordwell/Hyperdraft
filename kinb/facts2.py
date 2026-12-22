import sys,json,collections
sys.path.insert(0,'~/wt/kin-balance')
from src.cards.kindling import BOOK,DECKS
R=[json.loads(l) for p in sys.argv[1:] for l in open(p) if l.endswith('}\n')]; R=[r for r in R if r['won'] is not None and r['d'][0]!=r['d'][1]]
size=lambda f: BOOK.cards[f].size
p=lambda a:f"{100*sum(a)/max(1,len(a)):.0f}%({len(a)})"
v=[];g=[];gt=collections.Counter();vt=collections.Counter()
for r in R:
    f=lambda z,s: next((x[0] for x in r['grew'][z] if size(x[1])==s),99)
    a,b=f(0,3),f(1,3)
    if a!=b: v.append(r['won']==(0 if a<b else 1))
    a,b=f(0,2),f(1,2)
    if a!=b: g.append(r['won']==(0 if a<b else 1))
    for z in (0,1): gt[(f(z,2)+1)//2 if f(z,2)<99 else 'never']+=1; vt[(f(z,3)+1)//2 if f(z,3)<99 else 'never']+=1
print('n',len(R),'first vast wins',p(v),'first grown wins',p(g)); n=2*len(R)
print('grown by own turn',{k:round(100*c/n) for k,c in sorted(gt.items(),key=str)}); print('vast',{k:round(100*c/n) for k,c in sorted(vt.items(),key=str)})
E_=[r for r in R if r['cause']=='the deck was empty']; print('ends by empty deck',p([r in E_ for r in R]))
c=collections.Counter()
lead=[]
for r in R:
    s=[(a>b)-(a<b) for a,b in r['track']]; s=[x for x in s if x]; lead.append(sum(x!=y for x,y in zip(s,s[1:])))
    for a,b in r['track']:
        pass
print('lead changes a match',round(sum(lead)/len(lead),2),'matches with one or more',p([x>0 for x in lead]))
two=[]
for r in R:
    for a,b in r['track']:
        if a-b>=2: two.append(r['won']==0); break
        if b-a>=2: two.append(r['won']==1); break
print('first to lead by two candles wins',p(two))
pr=collections.defaultdict(list)
for r,l in zip(R,lead): pr[tuple(sorted(r['d']))].append((l>0,r['won'],r['turns'],r['d']))
for k,x in sorted(pr.items()): print(k,len(x),'first named wins',p([ (t[3][t[1]]==k[0]) for t in x]),'with a lead change',p([t[0] for t in x]),'median half turns',sorted(t[2] for t in x)[len(x)//2])
