#!/bin/bash
# vs.sh secs spec...  : each against regular, all decks
secs=$1; shift
for s in "$@"; do echo "== $s"; /tmp/mcb/pp duel "$s" regular --secs $secs --procs 4 | sed -n 3,4p; done
