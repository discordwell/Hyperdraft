#!/bin/bash
cd ~/wt/mend2-clankers; F=$LEAD/bin/far
$F -w 3 bash -c "cd frontend && npx vite build 2>&1 | tail -1; pkill -f '[s]cenes2.py 8591'; true"
$F -w 3 -k python ~/lab/mend2-clankers/scenes2.py 8591 | tail -1; sleep 6
$F -w 3 -s ~/lab/mend2-clankers/step.mjs ~/lab/mend2-clankers/runs.sh "$@"
