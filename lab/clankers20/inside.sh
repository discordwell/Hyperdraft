#!/bin/bash
cd ~/lab/clankers20; . ~/venv/bin/activate; P=4719; node pages.mjs $P ${BASE:-http://127.0.0.1:3719} > /tmp/clk20-pages.log 2>&1 & me=$!
for i in $(seq 40); do curl -s -o /dev/null -d 'return 1' http://127.0.0.1:$P && break; sleep .3; done
for f in "$@"; do echo "== $f"; curl -s --data-binary @$f http://127.0.0.1:$P; done
curl -s -d QUIT http://127.0.0.1:$P; sleep 1; kill $me 2> /dev/null; true
