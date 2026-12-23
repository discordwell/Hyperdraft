#!/bin/bash
# faces-sheet.sh PREFIX OUT.png FOE...: for each foe, 200 ms before its first blow, the hit, 200 ms after; the middle of the frame, 2x.
P=$1; O=$2; shift 2; F=()
for foe in "$@"; do for d in ~/results/films/$P-faces-?; do hit=$(grep "^[0-9]*-$foe-.*\"hurt\.\([1-4]\|held\)\|^[0-9]*-$foe-.*silk" $d/log.txt | head -1 | sed 's/-.*//'); [ -z "$hit" ] && continue; n=$((10#$hit)); for o in -5 0 1 5; do F+=("$(ls $d/$(printf %03d $((n+o)))-$foe-*.png)"); done; done; done
YARD=${YARD:-$HOME/w/light-opus/yard} node ~/moth-tools/crop.mjs $O 4 ${BOX:-80 90 560 250} ${ZOOM:-0.8} "${F[@]}"
