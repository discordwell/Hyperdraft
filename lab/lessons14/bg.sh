#!/bin/bash
# bg.sh <machine> <name> <command...>: a count over there, its words in <name>.txt
w=$1; o=~/lab/lessons14/$2.txt; shift 2; cd ~/wt/mend2-kindling; setsid nohup timeout 5000 $LEAD/bin/far -w $w nice "$@" > "$o" 2>&1 &
