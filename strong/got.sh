#!/bin/bash
# got.sh MODEL [SEEDFROM] [SEEDTO]   bring my records back and count them by deck
D=$LEAD/reports/strong/series
rsync -a -e "ssh -F $HOME/.ssh/$WORKERS" worker2:/tmp/strong/run/series/ $D/
python3 - "$@" <<'P'
import json, sys, collections, pathlib
m, a, b = sys.argv[1], int(sys.argv[2] if len(sys.argv) > 2 else 0), int(sys.argv[3] if len(sys.argv) > 3 else 10**9)
by, mins = collections.defaultdict(list), []
for l in (pathlib.Path.home() / "coordinator/reports/strong/series/series.jsonl").read_text().splitlines():
    r = json.loads(l)
    if r["model"] != m or not a <= r["seed"] < b: continue
    by[r["deck"]].append(r); mins.append(r["minutes"])
mark = {True: '+', False: '-', None: '?'}
tot = 0
for d, rs in sorted(by.items()):
    w = sum(bool(x["won"]) for x in rs); tot += w
    print(f'{d:9} {w}/{len(rs)}  ' + ' '.join(f"{x['foe'][:4]}{mark[x['won']]}{x['minutes']:.0f}m" for x in rs))
print(f'all {tot} of {len(mins)}, minutes a match: mean {sum(mins)/max(1,len(mins)):.1f}, longest {max(mins, default=0)}')
P
