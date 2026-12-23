#!/bin/bash
cd ~/wt/mend2-clankers; F=$LEAD/bin/far
[ -n "$BUILD" ] && $F -w 3 bash -c "cd frontend && npx vite build 2>&1 | tail -1"
$F -w 3 -s ~/lab/mend2-clankers/step.mjs ~/lab/mend2-clankers/runs.sh "$@"
