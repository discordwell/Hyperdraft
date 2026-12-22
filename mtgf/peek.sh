cd /tmp/mtgf/out; grep -h '^{"k"' ii_*.out | python -c "
import sys,json
for l in sys.stdin:
    r=json.loads(l); w=r['win']; print(r['a'][-26:], r['b'][-26:], 'winner', None if w is None else (r['a'],r['b'])[w][-26:], r['by'], r['turns'])"; pgrep -af mtgf/arena | grep -v bash | cut -c1-120
