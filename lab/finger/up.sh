#!/bin/bash
# up.sh: builds ~/wt/frame on machine 1, serves it on 8620 there
cd ~/wt/frame; F=$LEAD/bin/far; P=8620
$F -w 1 bash -c "cd frontend && npx vite build 2>&1 | tail -1; pkill -f '[p]ort $P( |\$)'; true"
$F -w 1 -k serve $P 2>&1 | tail -1
ssh -F $WORKERS worker1 "for i in \$(seq 90); do curl -sfm3 -o /dev/null http://127.0.0.1:$P/api/table/games && exit 0; sleep 1; done; exit 1" && echo "served on $P"
