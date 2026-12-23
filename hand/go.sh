#!/bin/bash
# go.sh "<game size out seed deck foe acts>" ... : builds, films by the slow clock, all at once
cd ~/wt/frame; F="$HOME/coordinator/bin/far -w 2 -s /tmp/hand/slow.mjs -b /tmp/hand/slow"; run="${AGAIN:+true}"; [ -n "$run" ] || run='(cd frontend && npx tsc --noEmit -p . ; npx vite build 2>&1 | tail -1)'
for a in "$@"; do run+="
${ENV} node /tmp/hand/slow.mjs 8676 $a &"; done; $F bash -c "$run
wait"
