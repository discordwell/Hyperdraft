#!/bin/bash
# page.sh <out> <files under frontend>
o=$1; shift; cd ~/wt/clean-house
(time $LEAD/bin/far bash -c "cd frontend && npx vitest run --reporter=verbose --maxWorkers=1 --minWorkers=1 $*") > $o 2>&1; echo done >> $o
