#!/bin/bash
# pairs.sh <tag> <seed> <a,b> [<a,b> ...]   each pair 280 s in parallel on the rented machine
cd ~/wt/depths; tag=$1; seed=$2; shift 2
for p in "$@"; do f=/tmp/dp/$tag-${p/,/-}; $LEAD/bin/far -b $f.json bash -c "PYPY=1 $LEAD/bin/yardstick depths hard --decks $p --seconds 280 --seed $seed --json $f.json" > $f.log 2>&1 & done; wait
for p in "$@"; do f=/tmp/dp/$tag-${p/,/-}; head -1 $f.log; sed -n 4,5p $f.log; grep "who begins" $f.log; done
