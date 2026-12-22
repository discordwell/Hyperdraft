#!/bin/bash
# g.sh W POLICY NAME SECONDS RUN ARGS : positions of a policy's matches on worker W, to /tmp/pkmb/x/NAME/s.*
cd ${LAB:-/tmp/pkmb/cc4}; w=$1; p=$2; n=$3; s=$4; r=$5; shift 5; mkdir -p /tmp/pkmb/x/$n
$LEAD/bin/far -w $w -s /tmp/pkmb/in -b /tmp/pkmb/x/$n python scripts/pokemon_teach.py gather /tmp/pkmb/x/$n/s --policy /tmp/pkmb/in/$p.bin --seconds $s --run $r "$@" 2>&1 | grep "matches\|Error"
