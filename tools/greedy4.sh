#!/bin/bash
# greedy4.sh N: the fast bot on Hard from the same starts, with no deal and with each deal; the first lines of each print.
cd $YARD; for d in none nothing-overboard two-moons keep-it-lit; do V=$([ $d = none ] || echo "--variant deal-$d"); node packages/sim/bin/sim-runs.ts --game mothlight --bot greedy --runs $1 --seeds dev --workers 1 --hard $V > /tmp/gd-$d.txt 2>/dev/null & done; wait
for d in none nothing-overboard two-moons keep-it-lit; do echo "== $d"; sed -n 1,4p /tmp/gd-$d.txt | cut -c1-220; done
