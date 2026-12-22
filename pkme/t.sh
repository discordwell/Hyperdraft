#!/bin/bash
# t.sh W TAG "NAME ARGS" ...: there.sh on worker W; output /tmp/pkme/W-TAG.txt
cd ${TREE:-~/wt/pokemon}; w=$1; tag=$2; shift 2; b=(); for a in "$@"; do b+=(-b /tmp/pkme/${a%% *}.jsonl); done
$LEAD/bin/far -w $w -s /tmp/pkme/reg.py -s /tmp/pkme/there.sh -s /tmp/pkme/mix50.bin "${b[@]}" /tmp/pkme/there.sh $tag "$@" 2>&1 | grep -v "^From the lead" > /tmp/pkme/$w-$tag-${1%% *}.txt
