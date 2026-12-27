#!/bin/bash
. ~/venv/bin/activate; export HANDS=/tmp/next-hands HYPERDRAFT_PICTURES=~/pictures PLAYWRIGHT_FROM=~/tools HEAVY=1; L=~/wt/next/scripts/table/lead
AT=/tmp/next-hands/serve/planted $L/serve.sh 8452; cd /tmp/next-play; node $L/play.mjs scp desk 8452 3 | cut -c1-1200; echo "with a planted fault: exit ${PIPESTATUS[0]}"; $L/serve.sh stop 8452
s=$(date +%s); env -u HEAVY_IN $L/check.sh cats depths; echo "check: exit $? after $(( $(date +%s) - s )) s"
