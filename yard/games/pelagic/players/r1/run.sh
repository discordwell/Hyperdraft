#!/bin/bash
# run.sh BOT SEEDS VARIANT...: from yard/, Act 1's decks, on 7 processes; whole seconds
b=$1; n=$2; shift 2
for v in "$@"; do echo "== $b $v"; export BB=$PWD/games/pelagic/players/r1/$v.mjs; [ "$v" = old ] && unset BB
for g in ${G:-end-1.1,end-1.2 end-1.3,end-1.5 end-1.4,end-1.6 starter,shoal-6 bones-6,gulp-6 vent-6,rise-6 shoal}; do BOT=$b timeout 600 node games/pelagic/players/mini.ts boss-1 $g $n 4 250 ${F:-900} & done | grep -v " ALL" | sort | cut -c1-200; wait; done
