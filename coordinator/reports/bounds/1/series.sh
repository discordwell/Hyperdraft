#!/bin/bash
# series.sh   All four games: Hard against Hard, then Regular against Hard, a hundred matches each and more where they are cheap.
D=$(dirname "$(realpath "$0")"); cd /tmp/bounds-1/tree; O=/tmp/bounds-1/series; mkdir -p $O
run() { python $D/measure.py $O/$1.jsonl $1 $2 $3 $4 2; }
run clankers hard:hard 0 320; run clankers regular:hard 1000 160
run depths hard:hard 0 160; run depths regular:hard 1000 120
run finance hard:hard 0 110; run finance regular:hard 1000 100
run scp hard:hard 0 100; run scp regular:hard 1000 100
echo done
