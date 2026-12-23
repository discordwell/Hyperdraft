cd ~/lab/held/tools
curl -s http://127.0.0.1:8863/api/table/games | python3 -c "
import json,sys
g=json.load(sys.stdin); g=g if isinstance(g,list) else g.get('games',g)
y=[x for x in g if (x.get('id') if isinstance(x,dict) else x)=='yugioh']; print([d.get('id') for d in y[0]['decks']] if y else g)"
for f in "$@"; do for s in 7 8 9; do echo "$f $s: $(timeout 100 node /tmp/steps-from.mjs 8863 yugioh $s 6 $f $f | grep -o 'comes<[a-z]*' | sort | uniq -c | tr '\n' ' ')"; done; done
