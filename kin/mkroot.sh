#!/bin/bash
# mkroot.sh name : a copy of what the sims read, to patch
r=/tmp/kin/roots/$1; mkdir -p $r/src/engine $r/src/ai $r/src/cards
cp ~/wt/kin/src/engine/kindling_core.py $r/src/engine/
cp -r ~/wt/kin/src/ai/core ~/wt/kin/src/ai/kindling $r/src/ai/
cp -r ~/wt/kin/src/cards/kindling $r/src/cards/
echo $r
