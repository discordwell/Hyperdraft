import importlib
from collections import defaultdict
for g in "cats hearthstone pokemon mtg yugioh depths scp clankers finance minecraft kindling draft".split():
    m=importlib.import_module(f"src.wiki.{g}").build()
    d=defaultdict(set); none=[]
    for c in m.cards:
        (d[c.art].add(c.key.name) if c.art else none.append(c.key.name))
    print(g,len(m.cards),'none:',none[:6],{k:sorted(v) for k,v in d.items() if len(v)>1})
