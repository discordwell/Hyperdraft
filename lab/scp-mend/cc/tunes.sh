#!/bin/bash
# tunes.sh < lines "OUT START ROUNDS N decks:.. knobs": side by side on the far machine; the last round of each is printed
K=
while read -r l; do set -- $l; o=$1; s=$2; (cd ~/wt/scp; $LEAD/bin/far -b ~/scp-balance-lab/cc/$o.par -b ~/scp-balance-lab/cc/$o.w env TH=${TH:-4} ~/scp-balance-lab/cc/tune.sh $o $3 $4 120,2@$s.par+$s.w 120,2@$s.par+$s.w $K "${@:5}" > /tmp/t_$o.txt 2>&1; echo "== $l"; tac /tmp/t_$o.txt | sed '/^round/q' | tac | grep -v "^w[01]\|Loaded" | cut -c1-400) < /dev/null & done; wait
