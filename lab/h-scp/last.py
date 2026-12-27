"""last.py MATCH  the beats of the last steps of a player's match, as its page is told them."""
import json, sys, urllib.request as u
p = json.load(u.urlopen(f'http://127.0.0.1:8414/api/table/{sys.argv[1]}?since=0'))
for s in p['steps'][-int((sys.argv + ['3'])[2]) if len(sys.argv) > 2 else -3:]:
    print(s['n'], s['by'], s['kind'], s['label'], json.dumps(s['beats'])[:900])
