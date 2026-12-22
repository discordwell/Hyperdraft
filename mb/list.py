import sys; sys.path.insert(0,'~/wt/mtg')
from src.table.games import mtg
from src.ai.mtg import registry
from src.cards import ALL_CARDS
from src.decks.deck import load_deck
import json,collections
out={}
for k in mtg.DECKS:
    d=registry._decks()[k]
    for c in load_deck(ALL_CARDS,d):
        r=out.setdefault(c.name,{'n':0,'decks':[],'types':sorted(t.name for t in c.characteristics.types),'cost':c.characteristics.mana_cost,'pt':[c.characteristics.power,c.characteristics.toughness],'subs':sorted(c.characteristics.subtypes),'text':c.text})
        r['n']+=1
        s=k.split('_')[0] if not k.startswith('sc') else k.split('_')[-2]
        if s not in r['decks']: r['decks'].append(s)
json.dump(out,open('/tmp/mb/cards.json','w'),indent=1)
by=collections.defaultdict(list)
for n,r in out.items(): by['+'.join(r['types'])].append(n)
for t,l in by.items(): print(t,len(l),'|',', '.join(sorted(l)))
import re
for n,r in out.items():
    if 'token' in (r['text'] or '').lower(): print('TOK',n,':',r['text'].replace('\n',' / ')[:260])
