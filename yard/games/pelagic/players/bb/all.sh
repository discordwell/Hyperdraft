#!/bin/bash
# all.sh "variants" "decks" SEEDS "bots" [FROM] : 7 at once, one line a deck. KEYS: "own.turned" is the turn after the last throw
cd "$(dirname "$0")/../../../.."
for v in $1; do for b in $4; do for d in $2; do echo "$v $b $d"; done; done; done | xargs -P 7 -L 1 bash -c 'BB=$0 BOT=$1 node games/pelagic/players/bb/mini.ts ${FIGHT:-boss-1} $2 '$3' 4 250 '${5:-900}' | grep -v "ALL" | sed "s/^/$0 /"' | sort
