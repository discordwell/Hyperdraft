#!/bin/bash
# rates.sh <won|first> <n> game...
cd ~/wt/mend2-kindling; . ~/venv/bin/activate; how=$1 n=$2; shift 2
for g in "$@"; do timeout 1500 python -m tests.table.lesson_play $g $how $n > ~/lab/lessons14/$how-$g.txt 2>&1; tail -1 ~/lab/lessons14/$how-$g.txt; done
