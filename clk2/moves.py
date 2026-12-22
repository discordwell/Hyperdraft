"""moves.py: list own-turn positions with drones in hand / yard discounts, from boards.json"""
import json
b=json.load(open('/tmp/clk2/boards.json'))
for x in b:
    d=x['board']
    if d['active']!='you' or d['phase'] not in ('building',): continue
    c=d['cards']; h=[c[i] for i in d['you']['hand']]
    dr=[i['name'] for i in h if i.get('drone')]
    if dr and d['you']['robots'] and d['you']['compute']>=3: print(x['match'],x['n'],x['decks'],'drones',dr,len(d['foe']['robots']),'v',len(d['you']['robots']),'yard',len(d['yard']),'compute',d['you']['compute'],[ (r,c[r].get('ready')) for r in d['you']['robots']])
