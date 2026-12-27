"""open.py GAME [seed]  a new match of a game on my server with its first decks; prints its id."""
import json, sys, urllib.request as u
base = 'http://127.0.0.1:8414/api/table'
games = json.load(u.urlopen(base + '/games'))['games']
g = next(x for x in games if x['id'] == sys.argv[1])
body = {'game': g['id'], 'level': 'regular', 'deck': g['first']['you'], 'foe_deck': g['first']['foe'], 'seed': int(sys.argv[2]) if len(sys.argv) > 2 else 7}
r = u.Request(base, json.dumps(body).encode(), {'Content-Type': 'application/json'})
print(json.load(u.urlopen(r))['id'])
