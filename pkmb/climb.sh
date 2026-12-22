#!/bin/bash
# climb.sh W FROM TO SECONDS VALUE ARGS : a round of climbing on worker W
cd ${LAB:-/tmp/pkmb/cc4}; w=$1; a=$2; b=$3; s=$4; v=$5; shift 5
$LEAD/bin/far -w $w -s /tmp/pkmb/in -b /tmp/pkmb/in/$b.bin python scripts/pokemon_teach.py climb /tmp/pkmb/in/$b.bin --policy /tmp/pkmb/in/$a.bin --value /tmp/pkmb/in/$v.bin --seconds $s --procs ${PROCS:-4} "$@" 2>&1 | grep "matches\|Error"
