#!/bin/bash
# run.sh <port> <out> <game>... : how late each large movement begins after it is called
port=$1 out=$2; shift 2
for g in "$@"; do ~/bin/heavy timeout 200 node ~/lab/blow/play.mjs $g desk $port 26 > $out-$g.txt 2>&1 & done; wait
for g in "$@"; do echo "== $g"; grep '^BLOWS' $out-$g.txt | python3 -c "
import sys,json
for l in sys.stdin:
    b=[x for x in json.loads(l[6:]) if x]; z=[x for x in b if x['z']] or b
    v=sorted(x['late'] for x in z); print(len(b),'movements,',len(z),'of attackers; begins late by', v and (v[0],v[len(v)//2],v[-1],'over 50:',sum(x>50 for x in v)))"; done
