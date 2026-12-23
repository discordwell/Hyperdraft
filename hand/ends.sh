#!/bin/bash
cd ~/wt/frame; k=0; run=true; for a in "$@"; do run+="
timeout 170 node /tmp/hand/ends.mjs 8676 $a &"; k=$((k+1)); [ $((k%3)) = 0 ] && run+="
wait"; done; $LEAD/bin/far -w 2 -s /tmp/hand/ends.mjs -b /tmp/hand/pages bash -c "$run
wait"
