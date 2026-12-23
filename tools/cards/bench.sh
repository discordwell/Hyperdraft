#!/bin/bash
# bench.sh ARGS...: decks.ts on worker 1, from this checkout as it stands.
cp ~/moth-notes/cards-tools/* ~/moth-tools/cards-bench/
FAR_QUIET=1 ~/moth-tools/far.sh ${ON:-w1} cards "cd ~/moth-tools/cards-bench; W=${W:-8} BOT='$BOT' node decks.ts $*"
