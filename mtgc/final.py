"""final.py FILE:DECK,DECK... FILE ... : one table from several runs, each file only for pairings whose two decks held the final lists in it"""
import sys; sys.path.insert(0,"/tmp/mtgc")
from fit import *
R=[]
for a in sys.argv[1:]:
    f,_,ds=a.partition(':'); ds=ds.split(',') if ds else list(N.values()); R+=[r for r in load([f]) if r['a'] in ds and r['b'] in ds]
s,f=fit(R); W=table(R); sg=lambda x:1/(1+math.exp(-x)); m=lambda x:100*(sg(x+f)+sg(x-f))/2; ds=sorted(s,key=lambda d:-s[d])
print(len(R),'matches, first seat %d'%(100*sg(f)),'empty library',sum(r['by']=='empty library' for r in R)); print('      '+''.join(f'{d:>12}' for d in ds))
for d in ds:
    n=sum(W[d,o]+W[o,d] for o in ds); w=sum(W[d,o] for o in ds)
    print(f'{d:6}'+''.join('       -    ' if o==d else f'{W[d,o]:>4}/{W[d,o]+W[o,d]:<3}({m(s[d]-s[o]):2.0f})' for o in ds),f'  {w}/{n} = {100*w/n:.0f}  fit {sum(m(s[d]-s[o]) for o in ds if o!=d)/7:.0f}')
for a in ds:
    for b in ds:
        w,n=W[a,b],W[a,b]+W[b,a]; x=m(s[a]-s[b])
        if a!=b and (x>=58 or w/max(n,1)>=.58): print(f'  {a}-{b} {w}/{n} = {100*w/max(n,1):.0f}  fit {x:.0f}')
