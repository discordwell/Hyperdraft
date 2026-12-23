#!/bin/bash
cd ~/wt/frame; k=0; run="${AGAIN:+true}"; [ -n "$run" ] || run="(cd frontend && npx vite build 2>&1 | tail -1)"; for a in "$@"; do run+="
timeout 170 node /tmp/hand/ends.mjs 8676 $a &"; k=$((k+1)); [ $((k%3)) = 0 ] && run+="
wait"; done; $LEAD/bin/far -w 3 -s /tmp/hand/ends.mjs -b /tmp/hand/pages bash -c "$run
wait"
