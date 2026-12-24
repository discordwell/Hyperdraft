#!/bin/bash
# walk2.sh <name> "<game> <size>" ...: as walks.sh -a, with a list of its own
cd ~/wt/mend2-kindling; F=$LEAD/bin/far; L=~/lab/lessons14; n=$1; shift; printf '%s\n' "$@" > $L/list-$n.txt
$F -w 4 -s $L/walk.mjs -s $L/sheet.py -s $L/there.sh -s $L/list-$n.txt -b $L/walk bash $L/there.sh 8361 list-$n.txt > $L/walk-$n.txt 2>&1
