import sys,re
"""ed.py file 'old=>new' ... on cards.py, each must match once"""
p='~/wt/kin/src/cards/kindling/cards.py'; s=open(p).read()
for a in sys.argv[1:]:
    x,y=a.split('=>'); assert s.count(x)==1,(x,s.count(x)); s=s.replace(x,y)
open(p,'w').write(s)
