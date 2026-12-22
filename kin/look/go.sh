#!/bin/bash
# go.sh <log> <size> <seed> <deck> <foe> <name> <upto> acts...
log=/tmp/kin/look/$1.log; shift; size=$1; shift
cd ~/wt/kin && timeout 400 $LEAD/bin/far node /tmp/kin/look/kin.mjs $size 8291 "$@" > $log 2>&1; echo done >> $log
