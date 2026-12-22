#!/bin/bash
# t.sh W NAME ARGS : gather on worker W; results /tmp/pkmb/NAME.0..3 here
cd ${LAB:-/tmp/pkmb/cc}; w=$1; name=$2; shift 2
$LEAD/bin/far -w $w -s /tmp/pkmb/in -b /tmp/pkmb/$name bash -c "mkdir -p /tmp/pkmb/$name; rm -f /tmp/pkmb/$name/*; python scripts/pokemon_teach.py gather /tmp/pkmb/$name/g $*" > /tmp/pkmb/$name.txt 2>&1
