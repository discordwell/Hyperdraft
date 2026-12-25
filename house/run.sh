#!/bin/bash
# run.sh <out> <paths and options>
o=$1; shift; cd ~/wt/clean-house
(time $LEAD/bin/far python -m pytest -q -p no:xdist "$@" --durations=30 --tb=short) > $o 2>&1; echo done >> $o
