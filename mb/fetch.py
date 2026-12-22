import sys; sys.path.insert(0,'~/wt/mtg')
import json, shutil, re
from pathlib import Path
from src.server import scryfall
cards=json.load(open('/tmp/mb/cards.json'))
out=Path('/tmp/mb/art'); out.mkdir(exist_ok=True)
kept=Path('/tmp/mb/kept')
names=[('art',n) for n,r in cards.items() if 'CREATURE' in r['types'] or 'PLANESWALKER' in r['types'] or n in ('Restless Cottage','Restless Reef','Restless Anchorage','Soulstone Sanctuary')]
names+= [('token-art',n) for n in ('Demon','Otter','Monk','Treefolk','Map','Food','Treasure','Clue')]
names+= [('art',n) for n,r in cards.items() if ('art',n) not in names]
slug=lambda n: re.sub(r'[^a-z0-9]+','_',n.lower()).strip('_')
for k,n in names:
    o=out/f"{'t-' if k!='art' else ''}{slug(n)}.jpg"
    if o.exists(): continue
    p=scryfall.find(k,n,kept)
    print(k,n,p)
    if p: shutil.copy(p,o)
