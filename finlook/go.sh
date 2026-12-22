#!/bin/bash
# go.sh size spp name:inflate ...   renders on w4, contact sheet /tmp/finlook/sheet.png
cd $LEAD/looks/finance/opus/src/render; S="ssh -F $HOME/.ssh/$WORKERS"; H=worker4
size=$1; spp=$2; shift 2
$S $H mkdir -p /tmp/finlook/raw; rsync -a -e "$S" *.h *.cpp $H:/tmp/finlook/
$S $H "cd /tmp/finlook && g++ -O3 -march=native -ffast-math -o balloons balloons.cpp -lpthread 2>&1 | grep -E 'error|Error' ; for a in $*; do nice ./balloons \${a%%:*} \${a##*:} $size $spp raw/\${a/:/_}.raw 8; done"
mkdir -p /tmp/finlook/raw; l=(); for a in "$@"; do l+=(/tmp/finlook/raw/${a/:/_}.raw); done
rsync -a -e "$S" $H:/tmp/finlook/raw/ /tmp/finlook/raw/; /tmp/finlook/v/bin/python compose.py /tmp/finlook/sheet.png "${l[@]}"
