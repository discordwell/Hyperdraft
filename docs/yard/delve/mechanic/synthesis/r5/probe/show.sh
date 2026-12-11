#!/bin/sh
# show.sh LOG: one line an arm.
python3 -c "
import sys,json
for l in open(sys.argv[1]):
    if l.startswith('{'):
        d=json.loads(l); print(d['name'],'win',d['win'],'a1',d['a1'][0],'a2',d['a2'][0],'stall',d['stall'],'share',d['share'],'inWins',d['shareWins'],'winsBy',d['winsBy'])
    else: print(l.strip()[:300])
" "$1"
