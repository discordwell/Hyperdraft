"""now.py T1,T2 OLDFILES -- NEWFILES : the table as the lists stand: old matches of pairings without the touched decks, and all new ones"""
import sys; sys.path.insert(0,"/tmp/mtgb")
from fit import *
t=sys.argv[1].split(','); k=sys.argv.index('--'); R=[r for r in load(sys.argv[2:k]) if r['a'] not in t and r['b'] not in t]+load(sys.argv[k+1:])
s,f=fit(R); W=table(R); sg=lambda x:1/(1+math.exp(-x)); m=lambda x:100*(sg(x+f)+sg(x-f))/2; ds=sorted(s,key=lambda d:-s[d])
print(len(R),'matches, first seat %d'%(100*sg(f))); print('      '+''.join(f'{d:>12}' for d in ds))
for d in ds:
    n=sum(W[d,o]+W[o,d] for o in ds); w=sum(W[d,o] for o in ds)
    print(f'{d:6}'+''.join('       -    ' if o==d else f'{W[d,o]:>4}/{W[d,o]+W[o,d]:<3}({m(s[d]-s[o]):2.0f})' for o in ds),f'  {w}/{n}   fit {sum(m(s[d]-s[o]) for o in ds if o!=d)/7:.0f}')
bad=[(m(s[a]-s[b]),a,b,W[a,b],W[a,b]+W[b,a]) for a in ds for b in ds if a!=b and s[a]>=s[b]]
print('fit 60 or worse:',', '.join(f'{a}-{b} {x:.0f} ({w}/{n})' for x,a,b,w,n in sorted(bad,reverse=True) if x>=60)); print('count beyond 60 and fit not:',', '.join(f'{a}-{b} {w}/{n} fit {x:.0f}' for x,a,b,w,n in bad if n and x<60 and not .4<=w/n<=.6))
