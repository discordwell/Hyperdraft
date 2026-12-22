#!/bin/bash
# cr.sh GAME CMD...   in the compiled tree of that game on worker 2, stale compiled files deleted first
cd /tmp/strong/c-$1 || exit 1; shift; send=(); for f in /tmp/strong/*.py; do send+=(-s "$f"); done
exec stdbuf -oL $LEAD/bin/far -w 2 "${send[@]}" bash -c 'find . -name "*.so" | sort | comm -23 - .sos | xargs -r rm; exec "$@"' _ "$@"
