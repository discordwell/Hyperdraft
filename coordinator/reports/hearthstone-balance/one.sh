#!/bin/bash
# one.sh CLASS [N] [LEVEL]   the class's share against each other deck, on a copy of the worktree as it is now
L=$(dirname $0); c=$1; n=${2:-25}; lv=${3:-regular}
$L/snap.sh one $L/py.sh pairs $lv $n 5 $c max=400 -cards > /tmp/hs-one-$c.txt; grep "^$c \|^  *all" /tmp/hs-one-$c.txt; sed -n "/^$c:/,/^[A-Z]/p" /tmp/hs-one-$c.txt | head -1 | cut -c1-200
