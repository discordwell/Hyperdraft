"""open.py DECK FOE LEVEL SEED: a match on my server; prints its id."""
import json, sys, urllib.request
d, f, l, s = sys.argv[1:5]
r = urllib.request.Request("http://127.0.0.1:8420/api/table", json.dumps({"game": "pokemon", "deck": d, "foe_deck": f, "level": l, "seed": int(s)}).encode(), {"Content-Type": "application/json"})
print(json.load(urllib.request.urlopen(r))["id"])
