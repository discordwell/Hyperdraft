#!/bin/bash
# r.sh W NAME ARGS: reg.py on worker W from ~/wt/pokemon; results /tmp/pkme/NAME.{jsonl,txt}
cd ${LAB:-~/wt/pokemon}; w=$1; name=$2; shift 2
$LEAD/bin/far -w $w -b /tmp/pkme/$name.jsonl python /tmp/pkme/reg.py /tmp/pkme/$name.jsonl "$@" > /tmp/pkme/$name.txt 2>&1
