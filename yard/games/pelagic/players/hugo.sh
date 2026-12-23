#!/bin/bash
# hugo.sh N: variants of Hugo beside Glim, two at a time
n=${1:-2}; D=shoal,rise,bones,vent,gulp
run() { echo "$1 $(HUGO="$1" node games/pelagic/players/mini-try.ts ${3:-boss-2-b} $2 $n)"; }
shift
for v in "$@"; do run "$v" end-2 & run "$v" $D & wait; done
