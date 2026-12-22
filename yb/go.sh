#!/bin/bash
# go.sh <size> <what,...>: build, serve afresh and look
cd ~/wt/yugioh
$LEAD/bin/far bash -c "cd frontend && npx tsc --noEmit -p . 2>&1 | head -20; npx vite build 2>&1 | grep -iE 'error|✓ built'; pkill -f '[p]ort 8251'; true" || exit 1
$LEAD/bin/far -k serve 8251 >/dev/null 2>&1; for size in ${1//,/ }; do $LEAD/bin/far -s /tmp/yb node /tmp/yb/look.mjs $size $2 2>&1 | tail -20; done
