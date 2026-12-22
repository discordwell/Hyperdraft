#!/bin/bash
# sw.sh W POLICY SECONDS DECK CHANGES.json
cd ${LAB:-/tmp/pkmb/cc5}; cp /tmp/pkmb/sw.py scripts/ 2>/dev/null; t=$4.$(basename $5 .json); mkdir -p /tmp/pkmb/sw/$t; cp $5 /tmp/pkmb/sw/$t/ch.json
$LEAD/bin/far -w $1 -s /tmp/pkmb/in -s /tmp/pkmb/sw/$t python scripts/sw.py /tmp/pkmb/sw/$t/o /tmp/pkmb/in/$2.bin $3 5 $4 /tmp/pkmb/sw/$t/ch.json 2>&1 | grep -v "^$" | tail -32
