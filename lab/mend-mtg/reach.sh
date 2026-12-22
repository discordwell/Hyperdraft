#!/bin/bash
# reach.sh OUT seconds seed firstlane margins... : two processes, no more
o=$1 s=$2 q=$3 f=$4; shift 4; mkdir -p $o
for i in $f $((f+1)); do timeout $((s+120)) python ~/lab/mend-mtg/reach.py $i 4 $s $q "$@" > $o/$i 2>&1 & done; wait
