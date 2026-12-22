#!/bin/bash
# got.sh [SEEDFROM] [SEEDTO]   bring the records back and count them by deck
. /tmp/sdepths/lib.sh; D=$LEAD/reports/strong/series-depths; mkdir -p $D; rsync -a -e "$SSH" $H:$L/series/ $D/
python3 - "$@" <<'P'
import json, sys, collections, pathlib
a, b = int(sys.argv[1] if len(sys.argv) > 1 else 0), int(sys.argv[2] if len(sys.argv) > 2 else 10**9)
by, mins = collections.defaultdict(list), []
for l in (pathlib.Path.home() / "coordinator/reports/strong/series-depths/series.jsonl").read_text().splitlines():
    r = json.loads(l)
    if not a <= r["seed"] < b: continue
    by[r["deck"]].append(r); mins.append(r["minutes"])
mark = {True: '+', False: '-', None: '?', 1: '+', 0: '-'}
tot = 0
for d, rs in sorted(by.items()):
    w = sum(bool(x["won"]) for x in rs); tot += w
    print(f'{d:14} {w}/{len(rs)}  ' + ' '.join(f"{x['foe'][:6]}{mark[x['won']]}{x['minutes']:.0f}m({x['seed']})" for x in rs))
print(f'all {tot} of {len(mins)}, minutes a match: mean {sum(mins)/max(1,len(mins)):.1f}, longest {max(mins, default=0)}')
P
