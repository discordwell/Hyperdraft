#!/bin/bash
cd ~/wt/frame; F="$HOME/coordinator/bin/far -w 2 -s /tmp/hand/lit.mjs -b /tmp/hand/pages/lit"; run="${AGAIN:+true}"; [ -n "$run" ] || run='(cd frontend && npx tsc --noEmit -p . ; npx vite build 2>&1 | tail -1)'
$F bash -c "$run
SKIP=2 CARD=1 node /tmp/hand/lit.mjs 8676 $*"
