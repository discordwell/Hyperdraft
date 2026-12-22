#!/bin/bash
# w.sh "cmd" : from the worktree, on the worker, with my tools there
cd ~/wt/finance; $LEAD/bin/far -s /tmp/finb/t bash -c "$1" 2>&1 | tail -${2:-25}
