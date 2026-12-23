#!/bin/bash
# start.sh "<game size out>" ...: door, Play, the deal; on machine 3, at full speed, two at a time
cd ~/wt/frame; F="$HOME/coordinator/bin/far -w 3 -s /tmp/hand/pages.mjs -b /tmp/hand/pages"; run="${AGAIN:+true}"; [ -n "$run" ] || run='(cd frontend && npx vite build 2>&1 | tail -1)'
k=0; for a in "$@"; do run+="
NUDGE=1 RATE=1 FROM=door node /tmp/hand/pages.mjs 8676 $a > /tmp/hand/pages/$(set -- $a; echo $3).txt 2>&1 &"; k=$((k+1)); [ $((k%2)) = 0 ] && run+="
wait"; done; $F bash -c "mkdir -p /tmp/hand/pages; $run
wait; tail -n 1 /tmp/hand/pages/st-*.txt"
