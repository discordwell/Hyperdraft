#!/bin/bash
# startbench.sh LABEL "roombench args;roombench args": runs them one after another in the background; result in ~/LABEL.txt
. env.sh; export YARD=$HOME/w/foes/yard; cd $YARD
L=$1; IFS=';' read -ra A <<< "$2"
(for a in "${A[@]}"; do node ~/moth-tools/roombench.ts $a; done > ~/$L.txt 2>&1; echo done >> ~/$L.txt) > /dev/null 2>&1 < /dev/null &
disown; sleep 1; echo started $L
