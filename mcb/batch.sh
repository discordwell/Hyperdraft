#!/bin/bash
# batch.sh secs deck spec...  : each spec plays the deck against Regular's five, same deals
secs=$1; deck=$2; shift 2
for s in "$@"; do echo "== $s"; /tmp/mcb/pp duel "$s" regular --secs $secs --procs 4 --decks $deck | sed -n 3,4p; done
