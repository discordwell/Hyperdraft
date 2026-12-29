# new list against today's, deal by deal
import glob
from collections import defaultdict
from statistics import mean
from table import rows
R='scripts/own/rows/'
new=rows([R+'proof-new-a.jsonl',R+'proof-new-b.jsonl']); old=rows([R+'proof-old-a.jsonl'])
pt=lambda r:(.5 if r['w'] is None else r['w']==(0 if r['a']=='dimir' else 1))
def by(rs):
    d=defaultdict(list)
    for r in rs: d[r['n'], r['a'], r['b'], r['level']].append(pt(r))
    return {k:mean(v) for k,v in d.items()}
N,O=by(new),by(old); tot=[]
for l in ('hard','regular'):
    for f in ('azorius','golgari','red'):
        ks=[k for k in O if k[3]==l and f in k[1:3]]; d=[N[k]-O[k] for k in ks]; m=mean(d); s=1.96*(sum((x-m)**2 for x in d)/(len(d)-1)/len(d))**.5
        sign=1 if f=='red' else -1; tot.append((sign*m,s)); print(l,f,f'today {100*mean(O[k] for k in ks):.0f} new {100*mean(N[k] for k in ks):.0f} difference {100*m:+.1f} ±{100*s:.1f} ({2*len(ks)} each)')
for a,b,w in ((0,3,'hard'),(3,6,'regular'),(0,6,'both')): print(w,'nearer to even by', round(100*mean(x for x,_ in tot[a:b]),1),'±',round(100*sum(s*s for _,s in tot[a:b])**.5/(b-a),1))
al=rows(glob.glob(R+'three-?.jsonl')+[R+'proof-old-a.jsonl'])
g=[r for r in al if {'golgari','dimir'}=={r['a'],r['b']}]
for l in ('hard','regular'):
    x=[r for r in g if r['level']==l]; q=[r for r in x if r['turn']<=10]; lib=[r for r in x if 'librar' in r['by']]
    print(l,len(x),'golgari-dimir; over by turn 10:',len(q),'golgari won',sum(1-pt(r) for r in q),'; two Cubs cast by turn 4:',len([r for r in x if sum(c=='Badgermole Cub' and t<=4 for t,k,c in r['cast'])>=2]), 'golgari won of these', sum(1-pt(r) for r in x if sum(c=='Badgermole Cub' and t<=4 for t,k,c in r['cast'])>=2), '; empty library',len(lib),'dimir won',sum(map(pt,lib)))
for f in ('azorius','red'):
    for l in ('hard','regular'):
        x=[r for r in al if r['level']==l and {f,'dimir'}=={r['a'],r['b']}]; lib=[r for r in x if 'librar' in r['by']]; lf=[r for r in x if 'librar' not in r['by']]; e=[r for r in x if r['turn']<=14]; t=[r for r in x if r['turn']>=17]
        dem=[r for r in x if any(c=='Doomsday Excruciator' and k==(0 if r['a']=='dimir' else 1) for _,k,c in r['cast'])]; nod=[r for r in x if r not in dem]
        print(f,l,len(x),'empty library',len(lib),'dimir',sum(map(pt,lib)),'; by life',len(lf),'dimir',sum(map(pt,lf)),'; over by 14',len(e),'dimir',sum(map(pt,e)),'; 17 on',len(t),'dimir',sum(map(pt,t)),'; demon cast',len(dem),sum(map(pt,dem)),'; not',len(nod),sum(map(pt,nod)))
