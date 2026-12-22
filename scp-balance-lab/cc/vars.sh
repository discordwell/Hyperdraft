#!/bin/bash
# vars.sh < lines "NAME SECS START decks:file knobs": up to 3 at once, on the far machine
while read -r l; do set -- $l; echo "$@"; (cd ~/wt/scp; $LEAD/bin/far -b ~/scp-balance-lab/cc/v_$1.par env DEEP=$DEEP ~/scp-balance-lab/cc/var.sh "$@" > /tmp/v_$1.txt 2>&1) < /dev/null & done; wait
