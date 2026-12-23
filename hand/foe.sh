#!/bin/bash
# foe.sh "<game size out seed>": ends a turn and films what they hold up
cd ~/wt/frame; k=0; run="${AGAIN:+true}"; [ -n "$run" ] || run="(cd frontend && npx vite build 2>&1 | tail -1)"; for a in "$@"; do run+="
CALM=$CALM SKIP=${SKIP:-2} LONG=${LONG:-24000} timeout 75 node /tmp/hand/foe.mjs 8676 $a &"; k=$((k+1)); [ $((k%2)) = 0 ] && run+="
wait"; done; $LEAD/bin/far -w ${W:-3} -s /tmp/hand/foe.mjs -b /tmp/hand/pages bash -c "$run
wait"
