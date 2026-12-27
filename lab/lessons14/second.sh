#!/bin/bash
# second.sh: serves the newest state again, asks Clankers' bench, walks the rest
cd ~/wt/mend2-kindling; F=$LEAD/bin/far; L=~/lab/lessons14
$LEAD/bin/far-serve 4 8361 > /tmp/l14-serve.txt 2>&1
$F -w 4 -s $L/probe.mjs -b $L/probe bash -c "mkdir -p $L/probe; for i in \$(seq 60); do curl -sfm3 -o /dev/null http://127.0.0.1:8361/api/table/games && break; sleep 1; done; node $L/probe.mjs 8361" > $L/probe.txt 2>&1
$L/walks.sh -a "$@"
