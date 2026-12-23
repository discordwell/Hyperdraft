#!/bin/bash
# all.sh "variants" "decks" SEEDS  : small bot, 6 at once, one line a deck
cd "$(dirname "$0")/../../../.."
for v in $1; do for d in $2; do echo "$v $d"; done; done | xargs -P 6 -L 1 bash -c 'BB=$0 node games/pelagic/players/bb/mini.ts boss-1 $1 '$3' | sed "s/^boss-1 */$0 $1 /"' | sort
