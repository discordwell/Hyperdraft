#!/bin/bash
# c.sh W WHAT NAME ARGS : pokemon_lab.py on CPython on worker W; results /tmp/pkmb/NAME.{jsonl,txt}
cd ${LAB:-/tmp/pkmb/cc}; w=$1; what=$2; name=$3; shift 3
$LEAD/bin/far -w $w -s /tmp/pkmb/in -b /tmp/pkmb/$name.jsonl bash -c "mkdir -p /tmp/pkmb; rm -f /tmp/pkmb/$name.jsonl; python scripts/pokemon_lab.py $what /tmp/pkmb/$name.jsonl $*" 2>&1 | sed '1,/^.*lead\/.*$/{/^$/d}' > /tmp/pkmb/$name.txt
