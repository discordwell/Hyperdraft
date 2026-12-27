"""write.py PICK.json: puts the pick (counted from the lists in the worktree now) into the worktree's house.py"""
import json,os,re,sys
p='~/wt/cats-balance/src/cards/cats/house.py'; s=open(p).read()
for d,x in json.load(open(sys.argv[1]))['decks'].items():
    m=re.search(r'(_deck\("'+re.escape(d)+r'",.*?\n\s+")([^"]+)(")',s,re.S); c=m.group(2).split(); out=[k for k,v in x.items() if v<0]; inn=[k for k,v in x.items() if v>0]
    for o,i in zip(out,inn): c[c.index(o)]=i
    assert len(set(c))==14 and len(out)==len(inn); s=s[:m.start(2)]+' '.join(c)+s[m.end(2):]
open(p,'w').write(s)
