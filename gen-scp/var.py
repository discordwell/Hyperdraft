"""var.py OUT NAME=base:+card*n,-card*n ... : a deck file with every deck, and these variants of them"""
import sys
from collections import OrderedDict
base={}
for l in open('decks.txt'):
    n,side,boss,*cs=l.split(); base[n]=(side,boss,OrderedDict((c.split('=')[0],int(c.split('=')[1])) for c in cs))
out=dict(base)
for a in sys.argv[2:]:
    name,rest=a.split('=',1); b,_,ch=rest.partition(':'); side,boss,cs=out[b]; cs=OrderedDict(cs)
    for c in filter(None,ch.split(',')):
        k,_,n=c[1:].partition('*'); n=int(n or 1); cs[k]=cs.get(k,0)+(n if c[0]=='+' else -n); assert cs[k]>=0,(name,k)
    assert sum(cs.values())==30,(name,sum(cs.values())); out[name]=(side,boss,cs)
with open(sys.argv[1],'w') as f:
    for n,(side,boss,cs) in out.items(): print(n,side,boss,*(f'{k}={v}' for k,v in cs.items() if v),file=f)
