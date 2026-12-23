#!/bin/bash
# seams-pair.sh OUT COLS CELLW -- before-dir after-dir roll times... [-- before-dir after-dir roll times...]: rows of before over after.
O=$1; C=$2; W=$3; shift 3; T=$(mktemp -d); F=(); 
while [ $# -gt 0 ]; do shift; B=$1; A=$2; R=$3; shift 3; TS=(); while [ $# -gt 0 ] && [ "$1" != "--" ]; do TS+=("$1"); shift; done
for w in before after; do D=$B; [ $w = after ] && D=$A; for t in "${TS[@]}"; do s=$(ls ~/results/films/$D/*-$R-$t.png | tail -1); ln -s "$s" "$T/$w-$R-$t.png"; F+=("$T/$w-$R-$t.png"); done; done; done
YARD=~/w/phone/yard node ~/moth-tools/sheet.mjs $O $C $W "${F[@]}"; rm -r "$T"
