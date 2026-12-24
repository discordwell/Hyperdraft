#!/bin/bash
# walks.sh [-a] "<game> <size>" ... : builds and serves mend2-kindling on machine 4 (-a: again, as it is served), walks the tutorials there; sheets come back to walk/
cd ~/wt/mend2-kindling; F=$LEAD/bin/far; P=8361; L=~/lab/lessons14
[ "$1" = -a ] && shift || $LEAD/bin/far-serve 4 $P > /tmp/l14-serve.txt 2>&1
printf '%s\n' "$@" > $L/list.txt
$F -w 4 -s $L/walk.mjs -s $L/sheet.py -s $L/there.sh -s $L/list.txt -b $L/walk bash $L/there.sh $P
