"""new.py YOURS THEIRS [level] [seed]   a new match of SCP on my server; prints its id. Without decks: their names."""
import json, sys, urllib.request as u
base = 'http://127.0.0.1:8414/api/table'
if len(sys.argv) < 3:
    g = next(x for x in json.load(u.urlopen(base + '/games'))['games'] if x['id'] == 'scp'); print([(d['id'], d['name']) for d in g['decks']]); sys.exit()
body = {'game': 'scp', 'deck': sys.argv[1], 'foe_deck': sys.argv[2], 'level': (sys.argv + ['regular'])[3] if len(sys.argv) > 3 else 'regular', 'seed': int(sys.argv[4]) if len(sys.argv) > 4 else 11}
print(json.load(u.urlopen(u.Request(base, json.dumps(body).encode(), {'Content-Type': 'application/json'})))['id'])
