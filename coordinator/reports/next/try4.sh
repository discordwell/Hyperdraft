#!/bin/bash
# plays: GAME SIZE MOVES pairs from the arguments, on 8451
export PLAYWRIGHT_FROM=~/tools; L=~/wt/next/scripts/table/lead; mkdir -p /tmp/next-play; cd /tmp/next-play
s=$(date +%s); node $L/play.mjs "$1" "$2" 8451 "$3"; echo "$1 $2: exit $? after $(( $(date +%s) - s )) s"
