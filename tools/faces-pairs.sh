#!/bin/bash
# faces-pairs.sh OUT.png FOE...: each foe 200 ms before its first blow, at the hit and 200 ms after; as it was (f0) in the first three columns, as it is (f1) in the last three.
O=$1; shift; F=()
for foe in "$@"; do for P in f0 f1; do for d in ~/results/films/$P-faces-?; do hit=$(grep "^[0-9]*-$foe-.*\"hurt\.\([1-4]\|held\)\|^[0-9]*-$foe-.*silk" $d/log.txt | head -1 | sed 's/-.*//'); [ -z "$hit" ] && continue; n=$((10#$hit)); for o in -5 0 5; do F+=("$(ls $d/$(printf %03d $((n+o)))-$foe-*.png)"); done; done; done; done
node ~/moth-tools/crop.mjs $O 6 ${BOX:-130 100 400 240} ${ZOOM:-0.8} "${F[@]}"
