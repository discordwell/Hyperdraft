#!/bin/bash
# vt.sh <files relative to frontend>  runs them on worker 1
cd ~/wt/clean-steel || exit 1
$LEAD/bin/far -w 1 bash -c "cd frontend && npx vitest run $* --maxWorkers=4 --minWorkers=1 --testTimeout=60000 --hookTimeout=90000" 2>&1 | sed 's/\x1b\[[0-9;]*m//g' > /tmp/clean-steel/vt.txt
grep -vE "^\s*$" /tmp/clean-steel/vt.txt | tail -${TAIL:-60} | cut -c1-300
