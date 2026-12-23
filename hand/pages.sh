#!/bin/bash
# pages.sh "<game size out>" ...
cd ~/wt/frame; F="$HOME/coordinator/bin/far -w 2 -s /tmp/hand/pages.mjs -b /tmp/hand/pages"; run="${AGAIN:+true}"; [ -n "$run" ] || run='(cd frontend && npx tsc --noEmit -p . ; npx vite build 2>&1 | tail -1)'
for a in "$@"; do run+="
${ENV} node /tmp/hand/pages.mjs 8676 $a &"; done; $F bash -c "$run
wait"
