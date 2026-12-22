#!/bin/bash
# go.sh NAME [pairs.py arguments but OUT]: on machine 3, what it plays lands in out/NAME.jsonl there and here
n=$1; shift; cd ~/wt/depths-balance
exec $LEAD/bin/far -w 3 -b /tmp/evendepths/out/$n.jsonl nice -n 5 python /tmp/evendepths/pairs.py "$1" "$2" "$3" "$4" "$5" "/tmp/evendepths/out/$n.jsonl" "${@:6}"
