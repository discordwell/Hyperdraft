#!/bin/bash
# log.sh W SPEC NAME SECONDS PROCS RUN
cd $LAB; cp /tmp/pkmb/log.py scripts/ 2>/dev/null; mkdir -p /tmp/pkmb/lg/$3
$LEAD/bin/far -w $1 -s /tmp/pkmb/in -b /tmp/pkmb/lg/$3 bash -c "mkdir -p /tmp/pkmb/lg/$3; python scripts/log.py /tmp/pkmb/lg/$3/m $2 $4 $5 $6" 2>&1 | tail -3
